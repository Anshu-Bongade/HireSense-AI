import chromadb
from functools import lru_cache
from app.config import get_settings
import os

RESUME_COLLECTION = "resume_chunks"
JOB_COLLECTION = "job_chunks"

@lru_cache(maxsize=1)
def get_chroma_client() -> chromadb.PersistentClient:
    settings = get_settings()
    os.makedirs(settings.chroma_db_path, exist_ok=True)
    client = chromadb.PersistentClient(path=settings.chroma_db_path)
    return client

def get_resume_collection():
    client = get_chroma_client()
    return client.get_or_create_collection(
        name=RESUME_COLLECTION,
        metadata={"hnsw:space": "cosine"},
    )

def get_job_collection():
    client = get_chroma_client()
    return client.get_or_create_collection(
        name=JOB_COLLECTION,
        metadata={"hnsw:space": "cosine"},
    )

def store_resume_chunks(
    candidate_id: str,
    resume_id: str,
    chunks: list[str],
    embeddings: list[list[float]],
    metadata_extra: dict = None,
):
    """Store resume chunks in ChromaDB with metadata isolation."""
    collection = get_resume_collection()
    
    # Delete old chunks for this resume
    try:
        old_results = collection.get(where={"resume_id": resume_id})
        if old_results["ids"]:
            collection.delete(ids=old_results["ids"])
    except Exception:
        pass
    
    ids = [f"{resume_id}_chunk_{i}" for i in range(len(chunks))]
    metadatas = [
        {
            "candidate_id": candidate_id,
            "resume_id": resume_id,
            "document_type": "resume",
            "chunk_index": i,
            **(metadata_extra or {}),
        }
        for i in range(len(chunks))
    ]
    
    collection.add(ids=ids, embeddings=embeddings, documents=chunks, metadatas=metadatas)

def store_job_chunks(
    job_id: str,
    hr_id: str,
    chunks: list[str],
    embeddings: list[list[float]],
):
    """Store job description chunks in ChromaDB."""
    collection = get_job_collection()
    
    # Delete old chunks for this job
    try:
        old_results = collection.get(where={"job_id": job_id})
        if old_results["ids"]:
            collection.delete(ids=old_results["ids"])
    except Exception:
        pass
    
    ids = [f"{job_id}_chunk_{i}" for i in range(len(chunks))]
    metadatas = [
        {
            "job_id": job_id,
            "hr_id": hr_id,
            "document_type": "job_description",
            "chunk_index": i,
        }
        for i in range(len(chunks))
    ]
    
    collection.add(ids=ids, embeddings=embeddings, documents=chunks, metadatas=metadatas)

def retrieve_resume_chunks(
    candidate_id: str,
    resume_id: str,
    query_embedding: list[float],
    n_results: int = 8,
) -> list[str]:
    """Retrieve relevant resume chunks for a candidate (strict isolation)."""
    collection = get_resume_collection()
    
    try:
        results = collection.query(
            query_embeddings=[query_embedding],
            n_results=n_results,
            where={"$and": [{"candidate_id": candidate_id}, {"resume_id": resume_id}]},
            include=["documents", "metadatas", "distances"],
        )
        
        if results["documents"] and results["documents"][0]:
            return results["documents"][0]
        return []
    except Exception as e:
        print(f"Retrieval error: {e}")
        return []

def retrieve_job_chunks(
    job_id: str,
    query_embedding: list[float],
    n_results: int = 5,
) -> list[str]:
    """Retrieve relevant job description chunks."""
    collection = get_job_collection()
    
    try:
        results = collection.query(
            query_embeddings=[query_embedding],
            n_results=n_results,
            where={"job_id": job_id},
            include=["documents", "metadatas", "distances"],
        )
        
        if results["documents"] and results["documents"][0]:
            return results["documents"][0]
        return []
    except Exception as e:
        print(f"Job retrieval error: {e}")
        return []

def get_all_resume_chunks(candidate_id: str, resume_id: str) -> list[str]:
    """Get all chunks for a resume (for full context)."""
    collection = get_resume_collection()
    try:
        results = collection.get(
            where={"$and": [{"candidate_id": candidate_id}, {"resume_id": resume_id}]},
            include=["documents"],
        )
        return results.get("documents", [])
    except Exception:
        return []

def delete_resume_chunks(resume_id: str):
    """Delete all chunks for a resume."""
    collection = get_resume_collection()
    try:
        results = collection.get(where={"resume_id": resume_id})
        if results["ids"]:
            collection.delete(ids=results["ids"])
    except Exception as e:
        print(f"Delete error: {e}")
