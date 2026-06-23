"""Reminder request / response schemas."""

from datetime import datetime

from pydantic import BaseModel, Field

from app.schemas.common import MongoResponse


class CreateReminderRequest(BaseModel):
    """POST /api/reminders body."""

    enabled: bool = True
    hour: int = Field(default=20, ge=0, le=23)
    method: str = "email"


class UpdateReminderRequest(BaseModel):
    """PATCH /api/reminders body (partial update)."""

    enabled: bool | None = None
    hour: int | None = Field(default=None, ge=0, le=23)
    method: str | None = None


class ReminderResponse(MongoResponse):
    """Reminder record returned to the client."""

    user_id: str
    enabled: bool
    hour: int
    method: str
    created_at: datetime
    updated_at: datetime
