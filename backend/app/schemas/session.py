"""Reading session request / response schemas."""

from datetime import datetime

from pydantic import BaseModel, Field

from app.schemas.common import MongoResponse


class LogSessionRequest(BaseModel):
    """POST /api/library/{entry_id}/sessions body."""

    pages_read: int = Field(..., gt=0)
    minutes: int | None = Field(default=None, ge=0)
    current_page: int = Field(..., ge=0)
    date: datetime | None = None


class SessionResponse(MongoResponse):
    """Reading session returned to the client."""

    entry_id: str
    date: datetime
    pages_read: int
    minutes: int | None = None
    current_page: int
    created_at: datetime
