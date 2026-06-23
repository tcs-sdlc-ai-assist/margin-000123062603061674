"""Book document model."""

from datetime import datetime, timezone

from beanie import Document
from pydantic import Field


class Book(Document):
    """Canonical book record (de-duplicated by book_id)."""

    book_id: str
    title: str
    author: str
    page_count: int | None = None
    cover_url: str | None = None
    source: str = "manual"  # "openlibrary" | "googlebooks" | "manual"
    genres: list[str] = Field(default_factory=list)
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(tz=timezone.utc),
    )
    updated_at: datetime = Field(
        default_factory=lambda: datetime.now(tz=timezone.utc),
    )

    class Settings:
        name = "books"
