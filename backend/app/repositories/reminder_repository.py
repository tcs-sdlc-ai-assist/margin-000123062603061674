"""Repository layer for Reminder documents."""

import logging
from datetime import datetime, timezone
from typing import Any

from beanie import PydanticObjectId
from pymongo.errors import DuplicateKeyError

from app.models.reminder import Reminder

logger = logging.getLogger(__name__)


async def create_or_get(user_id: str, **kwargs: Any) -> Reminder:
    """Return the existing reminder for the user, or create a new one."""
    existing = await Reminder.find_one(
        Reminder.user_id == PydanticObjectId(user_id),
    )
    if existing is not None:
        return existing

    reminder = Reminder(user_id=PydanticObjectId(user_id), **kwargs)
    try:
        await reminder.insert()
    except DuplicateKeyError:
        # Race condition: another request created it between our check and insert
        found = await Reminder.find_one(
            Reminder.user_id == PydanticObjectId(user_id),
        )
        if found is not None:
            return found
        raise  # pragma: no cover
    return reminder


async def update(user_id: str, **updates: Any) -> Reminder | None:
    """Apply partial updates to a user's reminder."""
    reminder = await Reminder.find_one(
        Reminder.user_id == PydanticObjectId(user_id),
    )
    if reminder is None:
        return None

    updates["updated_at"] = datetime.now(tz=timezone.utc)
    await reminder.set(updates)
    return reminder


async def delete(user_id: str) -> None:
    """Delete the reminder for a user."""
    reminder = await Reminder.find_one(
        Reminder.user_id == PydanticObjectId(user_id),
    )
    if reminder is not None:
        await reminder.delete()


async def get_all_enabled() -> list[Reminder]:
    """Return all reminders that are currently enabled."""
    return await Reminder.find(Reminder.enabled == True).to_list()  # noqa: E712
