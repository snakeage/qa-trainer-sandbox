"""Mock interview slot listing, booking, and cancellation endpoints."""

from datetime import UTC, datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.config import settings
from app.database import get_db
from app.models import InterviewSlot, User
from app.schemas import BookingCreateRequest, SlotResponse

router = APIRouter(tags=["slots"])


@router.get("/slots", response_model=list[SlotResponse])
def list_slots(db: Session = Depends(get_db)) -> list[InterviewSlot]:
    """Return all mock interview slots ordered by start timestamp."""
    return list(db.scalars(select(InterviewSlot).order_by(InterviewSlot.starts_at)).all())


@router.post("/bookings", response_model=SlotResponse)
def book_slot(
    payload: BookingCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> InterviewSlot:
    """Book an available future mock interview slot."""
    slot = db.get(InterviewSlot, payload.slot_id)
    if slot is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Slot not found")

    if not settings.demo_bugs and slot.starts_at <= datetime.now(UTC):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Cannot book a slot in the past",
        )

    if not settings.demo_bugs and slot.status == "booked":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Slot is already booked",
        )

    slot.status = "booked"
    slot.booked_by_user_id = current_user.id
    db.commit()
    db.refresh(slot)
    return slot


@router.post("/bookings/{slot_id}/cancel", response_model=SlotResponse)
def cancel_booking(
    slot_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> InterviewSlot:
    """Cancel a booking owned by the authenticated user."""
    slot = db.get(InterviewSlot, slot_id)
    if slot is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Slot not found")

    if slot.status != "booked":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Slot is not currently booked",
        )

    if slot.booked_by_user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Cannot cancel another user's booking",
        )

    slot.status = "available"
    slot.booked_by_user_id = None
    db.commit()
    db.refresh(slot)
    return slot
