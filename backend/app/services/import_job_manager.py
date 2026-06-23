"""CSV import job manager — start, process, and track import jobs."""

import csv
import io
import logging
from datetime import datetime, timezone

from app.repositories import import_job_repository, library_repository
from app.schemas.import_job import (
    ImportProgress,
    ImportStartResponse,
    ImportStatusResponse,
)
from app.services.book_service import get_or_create_book
from app.utils.exceptions import ImportJobError, NotFoundError

logger = logging.getLogger(__name__)

_MAX_RETRIES = 2


async def start_import(
    user_id: str,
    file_content: bytes,
    filename: str,
) -> ImportStartResponse:
    """Create an import job record and return its id.

    The caller (router) is responsible for launching ``process_csv`` as a
    background task after receiving this response.
    """
    job = await import_job_repository.create(user_id=user_id, filename=filename)
    return ImportStartResponse(job_id=str(job.id), status=job.status)


async def process_csv(
    job_id: str,
    user_id: str,
    file_content: bytes,
) -> None:
    """Parse a Goodreads-style CSV and import each row into the library.

    Expected columns (case-insensitive): Title, Author, ISBN, My Rating,
    Number of Pages, Exclusive Shelf.
    """
    try:
        text = file_content.decode("utf-8")
    except UnicodeDecodeError:
        text = file_content.decode("latin-1")

    reader = csv.DictReader(io.StringIO(text))
    rows = list(reader)
    total_rows = len(rows)

    progress = {"total_rows": total_rows, "success_count": 0, "error_count": 0}
    errors: list[dict] = []

    await import_job_repository.update_progress(job_id, progress)

    for idx, row in enumerate(rows):
        success = False
        last_error = ""

        for attempt in range(_MAX_RETRIES + 1):
            try:
                await _import_row(user_id, row)
                success = True
                break
            except Exception as exc:
                last_error = str(exc)
                logger.warning(
                    "Import row %d attempt %d failed: %s",
                    idx + 1,
                    attempt + 1,
                    last_error,
                )

        if success:
            progress["success_count"] += 1
        else:
            progress["error_count"] += 1
            errors.append(
                {
                    "row": idx + 1,
                    "title": row.get("Title", ""),
                    "error": last_error,
                }
            )

        # Update progress every 10 rows or on the last row
        if (idx + 1) % 10 == 0 or idx == total_rows - 1:
            await import_job_repository.update_progress(
                job_id,
                progress,
                errors=errors,
            )

    final_status = "completed" if progress["error_count"] == 0 else "completed"
    if progress["success_count"] == 0 and total_rows > 0:
        final_status = "failed"

    await import_job_repository.update_progress(
        job_id,
        progress,
        status=final_status,
        errors=errors,
    )

    logger.info(
        "Import job %s finished: %d/%d succeeded",
        job_id,
        progress["success_count"],
        total_rows,
    )


async def _import_row(user_id: str, row: dict) -> None:
    """Import a single CSV row: find/create book, add to library."""
    title = (row.get("Title") or "").strip()
    author = (row.get("Author") or "").strip()
    if not title:
        raise ImportJobError(message="Missing title")

    isbn = (row.get("ISBN") or row.get("ISBN13") or "").strip().strip('="')
    book_id = f"csv:{isbn}" if isbn else f"csv:{title[:40]}"

    page_count_raw = (row.get("Number of Pages") or "").strip()
    page_count: int | None = None
    if page_count_raw.isdigit():
        page_count = int(page_count_raw)

    rating_raw = (row.get("My Rating") or "").strip()
    rating: int | None = None
    if rating_raw.isdigit() and 1 <= int(rating_raw) <= 5:
        rating = int(rating_raw)

    shelf_map: dict[str, str] = {
        "to-read": "want-to-read",
        "currently-reading": "reading",
        "read": "finished",
    }
    raw_shelf = (row.get("Exclusive Shelf") or "want-to-read").strip().lower()
    shelf = shelf_map.get(raw_shelf, raw_shelf)

    book_data = {
        "book_id": book_id,
        "title": title,
        "author": author or "Unknown",
        "page_count": page_count,
        "source": "csv",
    }
    book = await get_or_create_book(book_data)

    try:
        entry = await library_repository.add_entry(
            user_id=user_id,
            book_id=book.book_id,
            shelf=shelf,
        )
    except Exception:
        # Book already in library — skip duplicate
        return

    if rating is not None:
        await library_repository.update_entry(str(entry.id), rating=rating)


async def get_import_status(job_id: str) -> ImportStatusResponse:
    """Return the current status of an import job."""
    job = await import_job_repository.get_by_id(job_id)
    if job is None:
        raise NotFoundError(message="Import job not found")

    return ImportStatusResponse(
        job_id=str(job.id),
        status=job.status,
        progress=ImportProgress(**job.progress),
        errors=job.errors,
        started_at=job.started_at,
        completed_at=job.completed_at,
    )
