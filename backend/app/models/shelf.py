"""Shelf document model."""

from datetime import datetime, timezone

from beanie import Document, PydanticObjectId
from pydantic import Field
from pymongo import IndexModel


class Shelf(Document):
    """A user-defined custom shelf."""

    user_id: PydanticObjectId
    name: str
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(tz=timezone.utc),
    )
    updated_at: datetime = Field(
        default_factory=lambda: datetime.now(tz=timezone.utc),
    )

    class Settings:
        name = "shelves"
        indexes = [
            IndexModel(
                [("user_id", 1), ("name", 1)],
                unique=True,
            ),
        ]
