"""Highlight document model."""

from datetime import datetime, timezone

from beanie import Document, PydanticObjectId
from pydantic import Field
from pymongo import IndexModel


class Highlight(Document):
    """A text highlight / annotation within a library entry."""

    entry_id: PydanticObjectId
    text: str
    page: int | None = None
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(tz=timezone.utc),
    )
    updated_at: datetime = Field(
        default_factory=lambda: datetime.now(tz=timezone.utc),
    )

    class Settings:
        name = "highlights"
        indexes = [
            IndexModel([("entry_id", 1)]),
        ]
