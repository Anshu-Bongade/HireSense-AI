from app.services.pdf_extractor import extract_text_from_pdf
from app.services.text_cleaner import clean_text, extract_sections, extract_skills_from_text
from app.services.chunker import chunk_text
from app.services.embedding_service import generate_embeddings, generate_single_embedding
from app.services.vector_store import (
    store_resume_chunks, store_job_chunks,
    retrieve_resume_chunks, retrieve_job_chunks,
    get_all_resume_chunks,
)
from app.services.scoring_service import calculate_compatibility_score
from app.services.gemini_service import generate_analysis, generate_chat_response

def ingest_resume(file_path: str, candidate_id: str, resume_id: str) -> dict:
    """Full resume ingestion pipeline."""
    # 1. Extract text
    raw_text = extract_text_from_pdf(file_path)
    
    # 2. Clean text
    cleaned_text = clean_text(raw_text)
    
    # 3. Extract sections and skills
    sections = extract_sections(cleaned_text)
    extracted_skills = extract_skills_from_text(cleaned_text)
    
    # 4. Chunk text
    chunks = chunk_text(cleaned_text)
    
    if not chunks:
        raise ValueError("No meaningful content could be extracted from the PDF.")
    
    # 5. Generate embeddings
    embeddings = generate_embeddings(chunks)
    
    # 6. Store in ChromaDB
    store_resume_chunks(
        candidate_id=candidate_id,
        resume_id=resume_id,
        chunks=chunks,
        embeddings=embeddings,
    )
    
    return {
        "extracted_text": cleaned_text,
        "extracted_skills": extracted_skills,
        "education": sections.get("education", ""),
        "experience": sections.get("experience", ""),
        "projects": sections.get("projects", ""),
        "num_chunks": len(chunks),
    }

def ingest_job(job_id: str, hr_id: str, job_text: str) -> dict:
    """Ingest job description into vector store."""
    cleaned = clean_text(job_text)
    chunks = chunk_text(cleaned, chunk_size=800, chunk_overlap=100)
    
    if not chunks:
        # Create single chunk if text is short
        chunks = [cleaned]
    
    embeddings = generate_embeddings(chunks)
    store_job_chunks(job_id=job_id, hr_id=hr_id, chunks=chunks, embeddings=embeddings)
    return {"num_chunks": len(chunks)}

def analyze_resume_against_job(
    candidate_id: str,
    resume_id: str,
    job_id: str,
    job_title: str,
    job_description: str,
    required_skills: list[str],
    preferred_skills: list[str],
    responsibilities: str,
    qualifications: str,
    extracted_skills: list[str] = None,
    resume_text: str = None,
) -> dict:
    """Full RAG pipeline for resume-job analysis."""
    
    # Build comprehensive job text and ingest it
    full_job_text = f"""
Job Title: {job_title}
Required Skills: {', '.join(required_skills)}
Preferred Skills: {', '.join(preferred_skills)}
Description: {job_description}
Responsibilities: {responsibilities}
Qualifications: {qualifications}
"""
    
    # Ingest or update job in vector store
    try:
        ingest_job(job_id=job_id, hr_id="system", job_text=full_job_text)
    except Exception as e:
        print(f"Job ingestion error (non-fatal): {e}")
    
    # 1. Create analysis query
    skills_query = f"Technical skills: {', '.join(required_skills[:10])}. Professional experience, projects, education for {job_title} role."
    
    # 2. Generate query embedding
    query_embedding = generate_single_embedding(skills_query)
    
    # 3. Retrieve relevant resume chunks
    resume_chunks = retrieve_resume_chunks(
        candidate_id=candidate_id,
        resume_id=resume_id,
        query_embedding=query_embedding,
        n_results=8,
    )
    
    # 4. Retrieve job description chunks
    job_chunks = retrieve_job_chunks(
        job_id=job_id,
        query_embedding=query_embedding,
        n_results=5,
    )
    
    # Fallback: use all chunks if retrieval returns empty
    if not resume_chunks:
        resume_chunks = get_all_resume_chunks(candidate_id, resume_id)
    
    # 5. Calculate deterministic compatibility score
    full_resume_text = "\n".join(resume_chunks) if resume_chunks else (resume_text or "")
    score_data = calculate_compatibility_score(
        required_skills=required_skills,
        resume_text=full_resume_text,
        extracted_skills=extracted_skills or [],
    )
    
    # 6. Call Gemini for AI analysis (if available)
    ai_result = generate_analysis(
        job_title=job_title,
        required_skills=required_skills,
        resume_chunks=resume_chunks,
        job_chunks=job_chunks,
        score_data=score_data,
    )
    
    if ai_result:
        return {
            "compatibility_score": score_data["total"],
            "score_breakdown": {
                "skillsScore": score_data["skills_score"],
                "experienceScore": score_data["experience_score"],
                "projectsScore": score_data["projects_score"],
                "educationScore": score_data["education_score"],
            },
            "matching_skills": score_data["matching_skills"],
            "missing_skills": score_data["missing_skills"],
            "relevant_experience": ai_result.get("relevant_experience", []),
            "relevant_projects": ai_result.get("relevant_projects", []),
            "strengths": ai_result.get("strengths", []),
            "improvement_suggestions": ai_result.get("improvement_suggestions", []),
            "summary": ai_result.get("summary", ""),
            "evidence": ai_result.get("evidence", []),
            "ai_available": True,
        }
    else:
        # Fallback to deterministic only
        return {
            "compatibility_score": score_data["total"],
            "score_breakdown": {
                "skillsScore": score_data["skills_score"],
                "experienceScore": score_data["experience_score"],
                "projectsScore": score_data["projects_score"],
                "educationScore": score_data["education_score"],
            },
            "matching_skills": score_data["matching_skills"],
            "missing_skills": score_data["missing_skills"],
            "relevant_experience": [],
            "relevant_projects": [],
            "strengths": [f"Demonstrates {len(score_data['matching_skills'])} of {len(required_skills)} required skills"] if score_data["matching_skills"] else [],
            "improvement_suggestions": [f"Consider adding these missing skills to your resume: {', '.join(score_data['missing_skills'][:3])}"] if score_data["missing_skills"] else [],
            "summary": f"Basic analysis completed. Compatibility score: {score_data['total']}/100. AI insights temporarily unavailable.",
            "evidence": [],
            "ai_available": False,
        }

def chat_with_resume(
    candidate_id: str,
    resume_id: str,
    question: str,
    history: list[dict] = None,
) -> str:
    """RAG-based chatbot for resume questions."""
    
    # Generate question embedding
    query_embedding = generate_single_embedding(question)
    
    # Retrieve relevant resume chunks
    chunks = retrieve_resume_chunks(
        candidate_id=candidate_id,
        resume_id=resume_id,
        query_embedding=query_embedding,
        n_results=6,
    )
    
    if not chunks:
        # Try to get all chunks
        chunks = get_all_resume_chunks(candidate_id, resume_id)
    
    if not chunks:
        return "I couldn't find your resume content. Please upload a resume first."
    
    return generate_chat_response(
        question=question,
        resume_chunks=chunks,
        history=history,
    )
