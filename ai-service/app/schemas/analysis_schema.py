from pydantic import BaseModel
from typing import Optional, List

class AnalysisRequest(BaseModel):
    candidate_id: str
    resume_id: str
    job_id: str
    job_title: str
    job_description: str
    required_skills: List[str]
    preferred_skills: Optional[List[str]] = []
    responsibilities: Optional[str] = ""
    qualifications: Optional[str] = ""

class ScoreBreakdown(BaseModel):
    skillsScore: float
    experienceScore: float
    projectsScore: float
    educationScore: float

class EvidenceItem(BaseModel):
    claim: str
    source: str
    supporting_text: str

class AnalysisResponse(BaseModel):
    compatibility_score: float
    score_breakdown: ScoreBreakdown
    matching_skills: List[str]
    missing_skills: List[str]
    relevant_experience: List[str]
    relevant_projects: List[str]
    strengths: List[str]
    improvement_suggestions: List[str]
    summary: str
    evidence: List[EvidenceItem]
    ai_available: bool
