"""Health check endpoint."""

from fastapi import APIRouter

from app.config import settings
from app.schemas import HealthResponse

router = APIRouter(tags=["health"])


@router.get("/health", response_model=HealthResponse)
def health_check() -> HealthResponse:
    """Return service status and current DEMO_BUGS mode flag."""
    return HealthResponse(status="ok", demo_bugs=settings.demo_bugs)
