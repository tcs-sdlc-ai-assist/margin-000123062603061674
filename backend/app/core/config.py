"""Application settings loaded from environment variables."""

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Central configuration — reads from .env and environment variables."""

    MONGODB_URL: str = "mongodb://localhost:27017/margin"
    SECRET_KEY: str = "change-me-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    ALLOWED_ORIGINS: str = "http://localhost:5173"
    OPEN_LIBRARY_API_URL: str = "https://openlibrary.org"
    GOOGLE_BOOKS_API_KEY: str = ""
    BCRYPT_ROUNDS: int = 12
    MAX_CSV_SIZE_MB: int = 10
    RATE_LIMIT_LOGIN: int = 5
    RATE_LIMIT_SEARCH: int = 10
    RATE_LIMIT_GENERAL: int = 60
    CACHE_TTL_SECONDS: int = 86400

    @property
    def allowed_origins_list(self) -> list[str]:
        """Parse comma-separated ALLOWED_ORIGINS into a list."""
        return [o.strip() for o in self.ALLOWED_ORIGINS.split(",") if o.strip()]

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()
