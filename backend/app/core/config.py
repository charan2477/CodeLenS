from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    MONGODB_URL: str
    DATABASE_NAME: str
    REDIS_URL: str
    SECRET_KEY: str
    GITHUB_CLIENT_ID: str
    GITHUB_CLIENT_SECRET: str
    GITHUB_REDIRECT_URI: str
    GROQ_API_KEY: str
    FRONTEND_URL: str
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24h
    REVIEW_FALLBACK_DELAY_SECONDS: int = 15

    class Config:
        env_file = ".env"

settings = Settings()
