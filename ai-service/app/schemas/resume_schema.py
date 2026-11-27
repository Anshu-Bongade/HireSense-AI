from pydantic import BaseModel
from typing import Optional, List

class ResumeIngestResponse(BaseModel):
    success: bool
    extracted_text: str
    extracted_skills: List[str]
    education: str
    experience: str
    projects: str
    num_chunks: int

class ChatRequest(BaseModel):
    candidate_id: str
    resume_id: str
    message: str
    history: Optional[List[dict]] = []

class ChatResponse(BaseModel):
    answer: str
    resume_id: str
