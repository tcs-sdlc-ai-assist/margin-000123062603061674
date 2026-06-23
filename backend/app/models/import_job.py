"""ImportJob document model."""

from datetime import datetime, timezone

from beanie import Document, PydanticObjectId
from pydantic import Field
from pymongo import IndexModel


class ImportJob(Document):
    """Tracks a CSV / bulk-import operation for a user."""

    user_id: PydanticObjectId
    filename: str
    status: str = "processing"  # "processing" | "completed" | "failed"
    progress: dict = Field(
        default_factory=lambda: {
            "total_rows": 0,
            "success_count": 0,
            "error_count": 0,
        },
    )
    errors: list[dict] = Field(default_factory=list)
    started_at: datetime = Field(
        default_factory=lambda: datetime.now(tz=timezone.utc),
    )
    completed_at: datetime | None = None

    class Settings:
        name = "import_jobs"
        indexes = [
            IndexModel([("user_id", 1), ("status", 1)]),
        ]
