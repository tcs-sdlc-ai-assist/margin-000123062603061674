"""Highlight / quote request / response schemas."""

from datetime import datetime

from pydantic import BaseModel, Field

from app.schemas.common import MongoResponse


class AddHighlightRequest(BaseModel):
    """POST /api/library/{entry_id}/highlights body."""

    text: str = Field(..., min_length=1)
    page: int | None = None


class EditHighlightRequest(BaseModel):
    """PATCH /api/library/{entry_id}/highlights/{highlight_id} body."""

    text: str | None = None
    page: int | None = None


class HighlightResponse(MongoResponse):
    """Highlight record returned to the client."""

    entry_id: str
    text: str
    page: int | None = None
    created_at: datetime
    updated_at: datetime
