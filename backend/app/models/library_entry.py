"""LibraryEntry document model."""

from datetime import datetime, timezone

from beanie import Document, PydanticObjectId
from pydantic import Field
from pymongo import IndexModel


class LibraryEntry(Document):
    """A user's personal copy / status of a book."""

    user_id: PydanticObjectId
    book_id: str
    shelf: str = "want-to-read"  # "want-to-read" | "reading" | "finished" | custom
    rating: int | None = None  # 1-5
    note: str | None = None
    tags: list[str] = Field(default_factory=list)
    current_page: int = 0
    added_at: datetime = Field(
        default_factory=lambda: datetime.now(tz=timezone.utc),
    )
    updated_at: datetime = Field(
        default_factory=lambda: datetime.now(tz=timezone.utc),
    )

    class Settings:
        name = "library_entries"
        indexes = [
            IndexModel(
                [("user_id", 1), ("book_id", 1)],
                unique=True,
            ),
            IndexModel([("user_id", 1), ("shelf", 1)]),
        ]
