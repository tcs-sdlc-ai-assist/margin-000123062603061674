"""Repository layer for Highlight documents."""

import logging
from datetime import datetime, timezone
from typing import Any

from beanie import PydanticObjectId

from app.models.highlight import Highlight

logger = logging.getLogger(__name__)


async def create(entry_id: str, text: str, page: int | None) -> Highlight:
    """Create and insert a new highlight."""
    highlight = Highlight(
        entry_id=PydanticObjectId(entry_id),
        text=text,
        page=page,
    )
    await highlight.insert()
    return highlight


async def list_for_entry(
    entry_id: str,
    page: int,
    page_size: int,
) -> tuple[list[Highlight], int]:
    """Return paginated highlights for a library entry."""
    oid = PydanticObjectId(entry_id)
    skip = (page - 1) * page_size
    total = await Highlight.find(Highlight.entry_id == oid).count()
    items = (
        await Highlight.find(Highlight.entry_id == oid)
        .sort("-created_at")
        .skip(skip)
        .limit(page_size)
        .to_list()
    )
    return items, total


async def update(highlight_id: str, **updates: Any) -> Highlight | None:
    """Apply partial updates to a highlight."""
    highlight = await Highlight.get(PydanticObjectId(highlight_id))
    if highlight is None:
        return None

    updates["updated_at"] = datetime.now(tz=timezone.utc)
    await highlight.set(updates)
    return highlight


async def delete(highlight_id: str) -> None:
    """Delete a highlight by id."""
    highlight = await Highlight.get(PydanticObjectId(highlight_id))
    if highlight is not None:
        await highlight.delete()
