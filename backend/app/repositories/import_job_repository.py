"""Repository layer for ImportJob documents."""

import logging
from datetime import datetime, timezone
from typing import Any

from beanie import PydanticObjectId

from app.models.import_job import ImportJob

logger = logging.getLogger(__name__)


async def create(user_id: str, filename: str) -> ImportJob:
    """Create and insert a new import job."""
    job = ImportJob(
        user_id=PydanticObjectId(user_id),
        filename=filename,
    )
    await job.insert()
    return job


async def update_progress(
    job_id: str,
    progress: dict[str, Any],
    status: str | None = None,
    errors: list[dict[str, Any]] | None = None,
) -> ImportJob | None:
    """Update the progress (and optionally status/errors) of an import job."""
    job = await ImportJob.get(PydanticObjectId(job_id))
    if job is None:
        return None

    updates: dict[str, Any] = {"progress": progress}
    if status is not None:
        updates["status"] = status
        if status in ("completed", "failed"):
            updates["completed_at"] = datetime.now(tz=timezone.utc)
    if errors is not None:
        updates["errors"] = errors

    await job.set(updates)
    return job


async def get_by_id(job_id: str) -> ImportJob | None:
    """Return an import job by id, or None."""
    return await ImportJob.get(PydanticObjectId(job_id))
