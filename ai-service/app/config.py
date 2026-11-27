from pydantic_settings import BaseSettings
from functools import lru_cache

class Settings(BaseSettings):
    ai_service_secret: str = ""
    gemini_api_key: str = ""
    gemini_model: str = "gemini-1.5-flash"
    chroma_db_path: str = "./chroma_db"
    embedding_model: str = "all-MiniLM-L6-v2"
    port: int = 8000

    class Config:
        env_file = ".env"
        extra = "ignore"

@lru_cache()
def get_settings() -> Settings:
    return Settings()
