"""Goodreads import job schemas."""

from datetime import datetime

from pydantic import BaseModel


class ImportStartResponse(BaseModel):
    """202 response after starting an import."""

    job_id: str
    status: str


class ImportProgress(BaseModel):
    """Progress counters for an import job."""

    total_rows: int
    success_count: int
    error_count: int


class ImportStatusResponse(BaseModel):
    """Full import job status returned to the client."""

    job_id: str
    status: str
    progress: ImportProgress
    errors: list[dict] = []
    started_at: datetime
    completed_at: datetime | None = None
