"""Repository layer for LibraryEntry documents."""

import logging
import re
from datetime import datetime, timezone
from typing import Any

from beanie import PydanticObjectId
from pymongo.errors import DuplicateKeyError

from app.models.highlight import Highlight
from app.models.library_entry import LibraryEntry
from app.models.reading_session import ReadingSession
from app.utils.exceptions import ConflictError

logger = logging.getLogger(__name__)


async def add_entry(
    user_id: str,
    book_id: str,
    shelf: str = "want-to-read",
) -> LibraryEntry:
    """Add a book to the user's library. Raises ConflictError on duplicate."""
    entry = LibraryEntry(
        user_id=PydanticObjectId(user_id),
        book_id=book_id,
        shelf=shelf,
    )
    try:
        await entry.insert()
    except DuplicateKeyError:
        logger.warning(
            "Duplicate library entry: user=%s book=%s",
            user_id,
            book_id,
        )
        raise ConflictError(message="Book already in library")
    return entry


async def get_entries(
    user_id: str,
    shelf: str | None,
    tag: str | None,
    query: str | None,
    page: int,
    page_size: int,
) -> tuple[list[LibraryEntry], int]:
    """Return paginated library entries for a user with optional filters."""
    filters: dict[str, Any] = {"user_id": PydanticObjectId(user_id)}

    if shelf is not None:
        filters["shelf"] = shelf

    if tag is not None:
        filters["tags"] = tag

    if query is not None:
        safe_query = re.escape(query)
        filters["$or"] = [
            {"book_id": {"$regex": safe_query, "$options": "i"}},
        ]

    skip = (page - 1) * page_size
    total = await LibraryEntry.find(filters).count()
    items = (
        await LibraryEntry.find(filters)
        .sort("-added_at")
        .skip(skip)
        .limit(page_size)
        .to_list()
    )
    return items, total


async def get_entry(entry_id: str) -> LibraryEntry | None:
    """Return a single library entry by id, or None."""
    return await LibraryEntry.get(PydanticObjectId(entry_id))


async def get_entry_for_user(entry_id: str, user_id: str) -> LibraryEntry | None:
    """Return the entry only if it belongs to the given user."""
    return await LibraryEntry.find_one(
        LibraryEntry.id == PydanticObjectId(entry_id),
        LibraryEntry.user_id == PydanticObjectId(user_id),
    )


async def update_entry(entry_id: str, **updates: Any) -> LibraryEntry | None:
    """Apply partial updates to a library entry using the Set operator."""
    entry = await LibraryEntry.get(PydanticObjectId(entry_id))
    if entry is None:
        return None

    updates["updated_at"] = datetime.now(tz=timezone.utc)
    await entry.set(updates)
    return entry


async def delete_entry(entry_id: str) -> None:
    """Delete a library entry and cascade-delete its sessions and highlights."""
    oid = PydanticObjectId(entry_id)

    # Cascade: remove related reading sessions and highlights
    await ReadingSession.find(ReadingSession.entry_id == oid).delete()
    await Highlight.find(Highlight.entry_id == oid).delete()

    entry = await LibraryEntry.get(oid)
    if entry is not None:
        await entry.delete()
