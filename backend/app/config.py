"""Application configuration loaded from environment variables."""

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Runtime settings for FastAPI and PostgreSQL."""

    database_url: str = "postgresql+psycopg://qa_user:qa_password@localhost:5432/qa_trainer"
    jwt_secret: str = "dev-only-change-me-secret"
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 120
    demo_bugs: bool = False
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    @property
    def cors_origin_list(self) -> list[str]:
        """Return parsed list of allowed CORS origins."""
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


settings = Settings()
