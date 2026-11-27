from fastapi import APIRouter, UploadFile, File, Form, Depends, HTTPException, Request
import tempfile
import os
import shutil
from app.utils.security import verify_internal_secret
from app.services.rag_pipeline import ingest_resume, chat_with_resume
from app.schemas.resume_schema import ChatRequest, ChatResponse

router = APIRouter()

@router.post("/ingest")
async def ingest_resume_endpoint(
    request: Request,
    file: UploadFile = File(...),
    candidate_id: str = Form(...),
    resume_id: str = Form(...),
):
    verify_internal_secret(request)
    
    if not file.filename.lower().endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are accepted")
    
    # Save uploaded file to temp location
    with tempfile.NamedTemporaryFile(delete=False, suffix='.pdf') as tmp:
        shutil.copyfileobj(file.file, tmp)
        tmp_path = tmp.name
    
    try:
        result = ingest_resume(
            file_path=tmp_path,
            candidate_id=candidate_id,
            resume_id=resume_id,
        )
        return {"success": True, **result}
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Ingestion failed: {str(e)}")
    finally:
        os.unlink(tmp_path)

@router.post("/chat")
async def resume_chat_endpoint(request: Request, body: ChatRequest):
    verify_internal_secret(request)
    
    answer = chat_with_resume(
        candidate_id=body.candidate_id,
        resume_id=body.resume_id,
        question=body.message,
        history=body.history,
    )
    
    return ChatResponse(answer=answer, resume_id=body.resume_id)
