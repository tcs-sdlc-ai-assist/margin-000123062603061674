"""Custom shelf management service."""

import logging

from beanie import PydanticObjectId

from app.models.library_entry import LibraryEntry
from app.repositories import shelf_repository
from app.schemas.shelf import ShelfResponse
from app.utils.exceptions import NotFoundError, ValidationError

logger = logging.getLogger(__name__)

_MAX_CUSTOM_SHELVES = 20


async def create_shelf(user_id: str, name: str) -> ShelfResponse:
    """Create a custom shelf, enforcing the per-user limit."""
    existing = await shelf_repository.list_for_user(user_id)
    if len(existing) >= _MAX_CUSTOM_SHELVES:
        raise ValidationError(
            code="MAX_SHELVES_REACHED",
            message=f"Maximum {_MAX_CUSTOM_SHELVES} custom shelves allowed",
        )

    shelf = await shelf_repository.create(user_id=user_id, name=name)
    return ShelfResponse.model_validate(shelf)


async def list_shelves(user_id: str) -> list[ShelfResponse]:
    """Return all custom shelves for the user."""
    shelves = await shelf_repository.list_for_user(user_id)
    return [ShelfResponse.model_validate(s) for s in shelves]


async def rename_shelf(
    shelf_id: str,
    user_id: str,
    name: str,
) -> ShelfResponse:
    """Rename a shelf after verifying ownership."""
    shelf = await shelf_repository.rename(shelf_id, name)
    if shelf is None:
        raise NotFoundError(message="Shelf not found")

    if str(shelf.user_id) != user_id:
        raise NotFoundError(message="Shelf not found")

    return ShelfResponse.model_validate(shelf)


async def delete_shelf(shelf_id: str, user_id: str) -> None:
    """Delete a shelf and reassign its entries to 'want-to-read'."""
    shelves = await shelf_repository.list_for_user(user_id)
    target = None
    for s in shelves:
        if str(s.id) == shelf_id:
            target = s
            break

    if target is None:
        raise NotFoundError(message="Shelf not found")

    # Reassign entries on this shelf to the default shelf
    entries = await LibraryEntry.find(
        LibraryEntry.user_id == PydanticObjectId(user_id),
        LibraryEntry.shelf == target.name,
    ).to_list()

    for entry in entries:
        await entry.set({"shelf": "want-to-read"})

    await shelf_repository.delete(shelf_id)
