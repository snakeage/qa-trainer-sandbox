"""Pydantic v2 request and response schemas exposed in OpenAPI/Swagger."""

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class HealthResponse(BaseModel):
    """Service liveness payload."""

    status: str
    demo_bugs: bool


class RegisterRequest(BaseModel):
    """User registration input."""

    email: EmailStr
    name: str = Field(min_length=2, max_length=80)
    password: str = Field(min_length=8, max_length=64)


class LoginRequest(BaseModel):
    """User login credentials."""

    email: EmailStr
    password: str = Field(min_length=1, max_length=64)


class TokenResponse(BaseModel):
    """Bearer JWT access token payload."""

    access_token: str
    token_type: str = "bearer"


class UserResponse(BaseModel):
    """Public profile representation."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    email: EmailStr
    name: str
    subscription_status: str
    created_at: datetime


class TaskResponse(BaseModel):
    """Trainer task shown to users (expected answer stays hidden)."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    category: Literal["python", "sql", "qa"]
    difficulty: Literal["easy", "medium"]
    description: str
    hint: str


class TaskSubmitRequest(BaseModel):
    """Answer submission for a trainer task."""

    answer: str = Field(min_length=1, max_length=500)


class AttemptResponse(BaseModel):
    """Recorded attempt result."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    task_id: int
    submitted_answer: str
    is_correct: bool
    created_at: datetime


class SlotResponse(BaseModel):
    """Mock interview slot representation."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    mentor_name: str
    topic: str
    starts_at: datetime
    status: Literal["available", "booked"]
    booked_by_user_id: int | None


class BookingCreateRequest(BaseModel):
    """Slot booking request."""

    slot_id: int = Field(gt=0)


class PaymentCreateRequest(BaseModel):
    """Checkout request using a 16-digit test card number."""

    plan: Literal["pro_monthly"] = "pro_monthly"
    card_number: str = Field(min_length=16, max_length=24)


class PaymentWebhookRequest(BaseModel):
    """Simulated payment gateway callback payload."""

    status: Literal["paid", "failed"]


class PaymentResponse(BaseModel):
    """Payment record returned by API."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    plan: str
    amount_rub: int
    card_last4: str
    status: Literal["pending", "paid", "failed"]
    created_at: datetime
    updated_at: datetime
