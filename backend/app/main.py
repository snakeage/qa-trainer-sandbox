"""FastAPI application entrypoint and OpenAPI metadata."""

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import init_db
from app.routers import auth, health, payments, slots, tasks


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncIterator[None]:
    """Initialize schema and demo data on application startup."""
    init_db()
    yield


app = FastAPI(
    title="QA Trainer Sandbox API",
    version="0.1.0",
    description="Учебный REST API стенд для ручного тестирования (Swagger, Postman, SQL) и автотестов.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(auth.router)
app.include_router(tasks.router)
app.include_router(slots.router)
app.include_router(payments.router)
