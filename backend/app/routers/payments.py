"""Test payment checkout and webhook simulation endpoints."""

import re

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.config import settings
from app.database import get_db
from app.models import Payment, User
from app.schemas import PaymentCreateRequest, PaymentResponse, PaymentWebhookRequest

router = APIRouter(tags=["payments"])

_PRO_MONTHLY_PRICE_RUB = 1990
_CARD_OUTCOMES: dict[str, str] = {
    "4276000000000000": "paid",
    "4276000000000001": "failed",
    "4276000000000002": "failed",
}


def _normalize_card(raw_card: str) -> str:
    digits = re.sub(r"[\s-]+", "", raw_card)
    if not digits.isdigit() or len(digits) != 16:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Card number must contain exactly 16 digits",
        )
    return digits


@router.get("/payments", response_model=list[PaymentResponse])
def list_my_payments(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[Payment]:
    """List payments created by the current user newest first."""
    stmt = (
        select(Payment)
        .where(Payment.user_id == current_user.id)
        .order_by(Payment.id.desc())
    )
    return list(db.scalars(stmt).all())


@router.post("/payments", response_model=PaymentResponse, status_code=status.HTTP_201_CREATED)
def create_payment(
    payload: PaymentCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Payment:
    """Create a test subscription payment using decision-table test cards."""
    digits = _normalize_card(payload.card_number)
    outcome = _CARD_OUTCOMES.get(digits, "pending")

    payment = Payment(
        user_id=current_user.id,
        plan=payload.plan,
        amount_rub=_PRO_MONTHLY_PRICE_RUB,
        card_last4=digits[-4:],
        status=outcome,
    )
    db.add(payment)
    if outcome == "paid":
        current_user.subscription_status = "pro"
    db.commit()
    db.refresh(payment)
    return payment


@router.post("/payments/{payment_id}/webhook", response_model=PaymentResponse)
def process_payment_webhook(
    payment_id: int,
    payload: PaymentWebhookRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Payment:
    """Apply a gateway status update to a pending payment."""
    payment = db.scalar(
        select(Payment).where(Payment.id == payment_id, Payment.user_id == current_user.id)
    )
    if payment is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Payment not found")

    if not settings.demo_bugs and payment.status in {"paid", "failed"}:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Payment status is already finalized",
        )

    payment.status = payload.status
    if payload.status == "paid":
        current_user.subscription_status = "pro"
    db.commit()
    db.refresh(payment)
    return payment
