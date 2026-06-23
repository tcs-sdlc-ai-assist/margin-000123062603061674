"""Repository layer for ReadingSession documents."""

import logging
from datetime import datetime
from typing import Any

from beanie import PydanticObjectId

from app.models.library_entry import LibraryEntry
from app.models.reading_session import ReadingSession

logger = logging.getLogger(__name__)


async def create_session(
    entry_id: str,
    date: datetime,
    pages_read: int,
    minutes: int | None,
    current_page: int,
) -> ReadingSession:
    """Create and insert a new reading session."""
    session = ReadingSession(
        entry_id=PydanticObjectId(entry_id),
        date=date,
        pages_read=pages_read,
        minutes=minutes,
        current_page=current_page,
    )
    await session.insert()
    return session


async def get_sessions_for_entry(
    entry_id: str,
    page: int,
    page_size: int,
) -> tuple[list[ReadingSession], int]:
    """Return paginated reading sessions for a library entry."""
    oid = PydanticObjectId(entry_id)
    skip = (page - 1) * page_size
    total = await ReadingSession.find(ReadingSession.entry_id == oid).count()
    items = (
        await ReadingSession.find(ReadingSession.entry_id == oid)
        .sort("-date")
        .skip(skip)
        .limit(page_size)
        .to_list()
    )
    return items, total


async def get_sessions_for_user(
    user_id: str,
    from_date: datetime | None = None,
    to_date: datetime | None = None,
) -> list[ReadingSession]:
    """Return all reading sessions for a user by joining through LibraryEntry.

    Optionally filter by date range.
    """
    uid = PydanticObjectId(user_id)

    # Step 1: get all entry ids belonging to the user
    entries = await LibraryEntry.find(LibraryEntry.user_id == uid).to_list()
    entry_ids = [entry.id for entry in entries]

    if not entry_ids:
        return []

    # Step 2: query sessions for those entries
    filters: dict[str, Any] = {"entry_id": {"$in": entry_ids}}

    if from_date is not None or to_date is not None:
        date_filter: dict[str, Any] = {}
        if from_date is not None:
            date_filter["$gte"] = from_date
        if to_date is not None:
            date_filter["$lte"] = to_date
        filters["date"] = date_filter

    sessions = (
        await ReadingSession.find(filters)
        .sort("-date")
        .to_list()
    )
    return sessions
