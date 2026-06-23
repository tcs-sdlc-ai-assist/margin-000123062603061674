"""User document model."""

from datetime import datetime, timezone
from typing import Annotated

from beanie import Document, Indexed
from pydantic import Field


class User(Document):
    """Registered user account."""

    email: Annotated[str, Indexed(unique=True)]
    password_hash: str
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(tz=timezone.utc),
    )
    last_login: datetime | None = None
    is_active: bool = True

    class Settings:
        name = "users"
