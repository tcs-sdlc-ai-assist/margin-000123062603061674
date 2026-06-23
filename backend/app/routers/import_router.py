"""Goodreads CSV import router."""

import logging
from typing import Annotated

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, UploadFile, status

from app.core.config import settings
from app.core.security import get_current_user
from app.schemas.import_job import ImportStartResponse, ImportStatusResponse
from app.services import import_job_manager

logger = logging.getLogger(__name__)

router = APIRouter(tags=["import"])

_MAX_FILE_SIZE = settings.MAX_CSV_SIZE_MB * 1024 * 1024  # bytes


@router.post("/goodreads", status_code=202, response_model=ImportStartResponse)
async def upload_goodreads_csv(
    file: UploadFile,
    background_tasks: BackgroundTasks,
    user_id: Annotated[str, Depends(get_current_user)],
) -> ImportStartResponse:
    """Upload a Goodreads CSV export for async import."""
    # Validate file extension
    filename = file.filename or ""
    if not filename.lower().endswith(".csv"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"error": {"code": "INVALID_FILE", "message": "Only .csv files are accepted"}},
        )

    # Read and validate file size
    content = await file.read()
    if len(content) > _MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail={"error": {"code": "FILE_TOO_LARGE", "message": f"File exceeds {settings.MAX_CSV_SIZE_MB} MB limit"}},
        )

    result = await import_job_manager.start_import(
        user_id=user_id,
        file_content=content,
        filename=filename,
    )

    # Launch background processing
    background_tasks.add_task(
        import_job_manager.process_csv,
        job_id=result.job_id,
        user_id=user_id,
        file_content=content,
    )

    return result


@router.get("/goodreads/{job_id}", response_model=ImportStatusResponse)
async def get_import_status(
    job_id: str,
    user_id: Annotated[str, Depends(get_current_user)],
) -> ImportStatusResponse:
    """Check the status of an import job."""
    return await import_job_manager.get_import_status(job_id=job_id)
