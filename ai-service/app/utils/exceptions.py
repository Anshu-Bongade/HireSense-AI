from fastapi import HTTPException

class ResumeNotFoundError(HTTPException):
    def __init__(self, resume_id: str):
        super().__init__(status_code=404, detail=f"Resume {resume_id} not found in vector store")

class PDFExtractionError(HTTPException):
    def __init__(self, msg: str = "Failed to extract text from PDF"):
        super().__init__(status_code=422, detail=msg)

class GeminiUnavailableError(HTTPException):
    def __init__(self):
        super().__init__(status_code=503, detail="AI service temporarily unavailable")
