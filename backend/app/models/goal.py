"""Goal document model."""

from datetime import datetime, timezone

from beanie import Document, PydanticObjectId
from pydantic import Field
from pymongo import IndexModel


class Goal(Document):
    """Annual reading goal for a user."""

    user_id: PydanticObjectId
    year: int
    goal_books: int | None = None
    goal_pages: int | None = None
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(tz=timezone.utc),
    )
    updated_at: datetime = Field(
        default_factory=lambda: datetime.now(tz=timezone.utc),
    )

    class Settings:
        name = "goals"
        indexes = [
            IndexModel(
                [("user_id", 1), ("year", 1)],
                unique=True,
            ),
        ]
