"""Trainer tasks and attempt submission endpoints."""

from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.config import settings
from app.database import get_db
from app.models import Attempt, Task, User
from app.schemas import AttemptResponse, TaskResponse, TaskSubmitRequest

router = APIRouter(tags=["tasks"])


@router.get("/tasks", response_model=list[TaskResponse])
def list_tasks(
    category: Literal["python", "sql", "qa"] | None = None,
    difficulty: Literal["easy", "medium"] | None = None,
    db: Session = Depends(get_db),
) -> list[Task]:
    """List trainer tasks with optional category and difficulty filters."""
    stmt = select(Task).order_by(Task.id)
    if category is not None:
        stmt = stmt.where(Task.category == category)
    if difficulty is not None:
        stmt = stmt.where(Task.difficulty == difficulty)
    return list(db.scalars(stmt).all())


@router.get("/tasks/{task_id}", response_model=TaskResponse)
def get_task(task_id: int, db: Session = Depends(get_db)) -> Task:
    """Return a single trainer task by ID."""
    task = db.get(Task, task_id)
    if settings.demo_bugs:
        # Intentional educational bug: missing null check triggers 500 on unknown ID.
        _ = task.title  # type: ignore[union-attr]
    if task is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")
    return task


@router.post("/tasks/{task_id}/submit", response_model=AttemptResponse, status_code=status.HTTP_201_CREATED)
def submit_task(
    task_id: int,
    payload: TaskSubmitRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Attempt:
    """Check submitted answer and persist user attempt."""
    task = db.get(Task, task_id)
    if task is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")

    is_correct = payload.answer.strip().lower() == task.expected_answer.strip().lower()
    attempt = Attempt(
        user_id=current_user.id,
        task_id=task.id,
        submitted_answer=payload.answer.strip(),
        is_correct=is_correct,
    )
    db.add(attempt)
    db.commit()
    db.refresh(attempt)
    return attempt


@router.get("/attempts", response_model=list[AttemptResponse])
def list_my_attempts(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[Attempt]:
    """List current user's task attempts ordered newest first."""
    stmt = (
        select(Attempt)
        .where(Attempt.user_id == current_user.id)
        .order_by(Attempt.id.desc())
    )
    return list(db.scalars(stmt).all())
