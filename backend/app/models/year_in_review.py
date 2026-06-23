"""YearInReview document model."""

from datetime import datetime, timezone

from beanie import Document, PydanticObjectId
from pydantic import Field
from pymongo import IndexModel


class YearInReview(Document):
    """Cached year-in-review summary for a user."""

    user_id: PydanticObjectId
    year: int
    summary: dict = Field(default_factory=dict)
    generated_at: datetime = Field(
        default_factory=lambda: datetime.now(tz=timezone.utc),
    )

    class Settings:
        name = "year_in_review"
        indexes = [
            IndexModel(
                [("user_id", 1), ("year", 1)],
                unique=True,
            ),
        ]
