"""Reminder document model."""

from datetime import datetime, timezone
from typing import Annotated

from beanie import Document, Indexed, PydanticObjectId
from pydantic import Field


class Reminder(Document):
    """Per-user reading reminder preferences."""

    user_id: Annotated[PydanticObjectId, Indexed(unique=True)]
    enabled: bool = True
    hour: int = 20  # 0-23
    method: str = "email"
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(tz=timezone.utc),
    )
    updated_at: datetime = Field(
        default_factory=lambda: datetime.now(tz=timezone.utc),
    )

    class Settings:
        name = "reminders"
