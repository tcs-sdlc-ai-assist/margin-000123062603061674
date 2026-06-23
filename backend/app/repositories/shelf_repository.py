"""Repository layer for Shelf documents."""

import logging
from datetime import datetime, timezone
from typing import Any

from beanie import PydanticObjectId
from pymongo.errors import DuplicateKeyError

from app.models.shelf import Shelf
from app.utils.exceptions import ConflictError

logger = logging.getLogger(__name__)


async def create(user_id: str, name: str) -> Shelf:
    """Create a custom shelf. Raises ConflictError on duplicate name per user."""
    shelf = Shelf(user_id=PydanticObjectId(user_id), name=name)
    try:
        await shelf.insert()
    except DuplicateKeyError:
        logger.warning("Duplicate shelf name '%s' for user %s", name, user_id)
        raise ConflictError(message=f"Shelf '{name}' already exists")
    return shelf


async def list_for_user(user_id: str) -> list[Shelf]:
    """Return all custom shelves for a user."""
    return await Shelf.find(
        Shelf.user_id == PydanticObjectId(user_id),
    ).sort("name").to_list()


async def rename(shelf_id: str, name: str) -> Shelf | None:
    """Rename a shelf. Returns None if not found."""
    shelf = await Shelf.get(PydanticObjectId(shelf_id))
    if shelf is None:
        return None

    shelf.name = name
    shelf.updated_at = datetime.now(tz=timezone.utc)
    await shelf.save()
    return shelf


async def delete(shelf_id: str) -> None:
    """Delete a shelf by id."""
    shelf = await Shelf.get(PydanticObjectId(shelf_id))
    if shelf is not None:
        await shelf.delete()
