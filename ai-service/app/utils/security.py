from fastapi import Request, HTTPException, status
from app.config import get_settings

def verify_internal_secret(request: Request):
    settings = get_settings()
    if not settings.ai_service_secret:
        return  # Allow if no secret configured (dev mode)
    secret = request.headers.get("X-Internal-Secret", "")
    if secret != settings.ai_service_secret:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Unauthorized: Invalid internal secret")
