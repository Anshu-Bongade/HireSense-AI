from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import os

from app.config import get_settings
from app.api import resume_routes, analysis_routes

def create_app() -> FastAPI:
    settings = get_settings()
    
    app = FastAPI(
        title="HireSense AI - RAG Microservice",
        description="Resume Intelligence and Analysis Service",
        version="1.0.0",
    )
    
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["http://localhost:5000"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    
    app.include_router(resume_routes.router, prefix="/api/v1/resume", tags=["Resume"])
    app.include_router(analysis_routes.router, prefix="/api/v1/analysis", tags=["Analysis"])
    
    @app.get("/health")
    async def health():
        return {"status": "ok", "service": "HireSense AI RAG Service", "ai_configured": bool(settings.gemini_api_key)}
    
    return app

app = create_app()

if __name__ == "__main__":
    import uvicorn
    settings = get_settings()
    uvicorn.run("app.main:app", host="0.0.0.0", port=settings.port, reload=True)
