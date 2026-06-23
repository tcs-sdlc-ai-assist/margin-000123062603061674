"""Book search and response schemas."""

from datetime import datetime

from pydantic import BaseModel

from app.schemas.common import MongoResponse


class BookSearchResult(BaseModel):
    """A single result from the book search endpoint."""

    book_id: str
    title: str
    author: str
    page_count: int | None = None
    cover_url: str | None = None
    source: str
    genres: list[str] = []


class BookSearchResponse(BaseModel):
    """Response envelope for the book search endpoint."""

    items: list[BookSearchResult]


class BookResponse(MongoResponse):
    """Full book record returned from the database."""

    book_id: str
    title: str
    author: str
    page_count: int | None = None
    cover_url: str | None = None
    source: str
    genres: list[str] = []
    created_at: datetime
    updated_at: datetime
