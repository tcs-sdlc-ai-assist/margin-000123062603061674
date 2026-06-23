"""ReadingSession document model."""

from datetime import datetime, timezone

from beanie import Document, PydanticObjectId
from pydantic import Field
from pymongo import IndexModel


class ReadingSession(Document):
    """A single reading session tied to a library entry."""

    entry_id: PydanticObjectId
    date: datetime
    pages_read: int
    minutes: int | None = None
    current_page: int
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(tz=timezone.utc),
    )

    class Settings:
        name = "reading_sessions"
        indexes = [
            IndexModel([("entry_id", 1), ("date", -1)]),
        ]
