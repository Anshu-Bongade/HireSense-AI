from fastapi import APIRouter, Depends, HTTPException, Request
from app.utils.security import verify_internal_secret
from app.services.rag_pipeline import analyze_resume_against_job
from app.schemas.analysis_schema import AnalysisRequest, AnalysisResponse

router = APIRouter()

@router.post("/analyze", response_model=AnalysisResponse)
async def analyze_endpoint(request: Request, body: AnalysisRequest):
    verify_internal_secret(request)
    
    try:
        result = analyze_resume_against_job(
            candidate_id=body.candidate_id,
            resume_id=body.resume_id,
            job_id=body.job_id,
            job_title=body.job_title,
            job_description=body.job_description,
            required_skills=body.required_skills,
            preferred_skills=body.preferred_skills,
            responsibilities=body.responsibilities,
            qualifications=body.qualifications,
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")
