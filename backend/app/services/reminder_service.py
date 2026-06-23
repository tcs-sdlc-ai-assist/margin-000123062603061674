"""Reminder CRUD service with scheduler placeholders."""

import logging

from app.models.reminder import Reminder
from app.repositories import reminder_repository
from app.schemas.reminder import (
    CreateReminderRequest,
    ReminderResponse,
    UpdateReminderRequest,
)
from app.utils.exceptions import NotFoundError

logger = logging.getLogger(__name__)


async def create_reminder(
    user_id: str,
    request: CreateReminderRequest,
) -> ReminderResponse:
    """Create (or return existing) reminder for the user."""
    reminder = await reminder_repository.create_or_get(
        user_id=user_id,
        enabled=request.enabled,
        hour=request.hour,
        method=request.method,
    )
    if reminder.enabled:
        await schedule_reminder(reminder)
    return ReminderResponse.model_validate(reminder)


async def get_reminder(user_id: str) -> ReminderResponse:
    """Return the user's reminder settings."""
    from beanie import PydanticObjectId

    reminder = await Reminder.find_one(
        Reminder.user_id == PydanticObjectId(user_id),
    )
    if reminder is None:
        raise NotFoundError(message="Reminder not found")
    return ReminderResponse.model_validate(reminder)


async def get_reminder_or_none(user_id: str) -> ReminderResponse | None:
    """Return the user's reminder settings, or None if none exists."""
    from beanie import PydanticObjectId

    reminder = await Reminder.find_one(
        Reminder.user_id == PydanticObjectId(user_id),
    )
    if reminder is None:
        return None
    return ReminderResponse.model_validate(reminder)


async def update_reminder(
    user_id: str,
    request: UpdateReminderRequest,
) -> ReminderResponse:
    """Update the user's reminder settings."""
    update_data: dict = {}
    if request.enabled is not None:
        update_data["enabled"] = request.enabled
    if request.hour is not None:
        update_data["hour"] = request.hour
    if request.method is not None:
        update_data["method"] = request.method

    if not update_data:
        return await get_reminder(user_id)

    reminder = await reminder_repository.update(user_id, **update_data)
    if reminder is None:
        raise NotFoundError(message="Reminder not found")

    if reminder.enabled:
        await schedule_reminder(reminder)
    else:
        await unschedule_reminder(user_id)

    return ReminderResponse.model_validate(reminder)


async def delete_reminder(user_id: str) -> None:
    """Delete the user's reminder and unschedule it."""
    await unschedule_reminder(user_id)
    await reminder_repository.delete(user_id)


async def schedule_reminder(reminder: Reminder) -> None:
    """Placeholder: schedule a reminder job via APScheduler.

    In a production setup this would add a cron/interval job to the
    APScheduler instance for sending the notification at ``reminder.hour``.
    """
    logger.info(
        "Scheduling reminder for user=%s at hour=%d via %s",
        reminder.user_id,
        reminder.hour,
        reminder.method,
    )


async def unschedule_reminder(user_id: str) -> None:
    """Placeholder: remove the APScheduler job for the user.

    In a production setup this would call ``scheduler.remove_job(job_id)``
    where ``job_id`` is derived from the user id.
    """
    logger.info("Unscheduling reminder for user=%s", user_id)
