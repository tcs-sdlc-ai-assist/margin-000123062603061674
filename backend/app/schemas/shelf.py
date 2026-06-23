"""Shelf request / response schemas."""

from datetime import datetime

from pydantic import BaseModel, Field

from app.schemas.common import MongoResponse


class CreateShelfRequest(BaseModel):
    """POST /api/shelves body."""

    name: str = Field(..., min_length=1, max_length=50)


class RenameShelfRequest(BaseModel):
    """PATCH /api/shelves/{shelf_id} body."""

    name: str = Field(..., min_length=1, max_length=50)


class ShelfResponse(MongoResponse):
    """Shelf record returned to the client."""

    user_id: str
    name: str
    created_at: datetime
    updated_at: datetime


class ShelfListResponse(BaseModel):
    """Response envelope for the shelf list endpoint."""

    items: list[ShelfResponse]
