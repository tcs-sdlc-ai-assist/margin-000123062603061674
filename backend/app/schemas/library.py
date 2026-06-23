"""Library entry request / response schemas."""

from datetime import datetime

from pydantic import BaseModel, Field

from app.schemas.book import BookResponse
from app.schemas.common import MongoResponse


class AddBookRequest(BaseModel):
    """POST /api/library body."""

    book_id: str | None = None
    title: str
    author: str
    page_count: int | None = None
    cover_url: str | None = None
    source: str = "manual"
    genres: list[str] = []
    shelf: str = "want-to-read"


class UpdateEntryRequest(BaseModel):
    """PATCH /api/library/{entry_id} body (partial update)."""

    shelf: str | None = None
    rating: int | None = Field(default=None, ge=1, le=5)
    note: str | None = None
    tags: list[str] | None = None
    current_page: int | None = None


class LibraryEntryResponse(MongoResponse):
    """Full library entry returned to the client."""

    user_id: str
    book_id: str
    shelf: str
    rating: int | None = None
    note: str | None = None
    tags: list[str] = []
    current_page: int = 0
    added_at: datetime
    updated_at: datetime
    book: BookResponse | None = None
