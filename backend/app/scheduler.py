"""APScheduler setup for daily reading reminders."""

import logging

from apscheduler.schedulers.asyncio import AsyncIOScheduler

logger = logging.getLogger(__name__)

scheduler = AsyncIOScheduler()


async def start_scheduler() -> None:
    """Rehydrate reminder jobs from the database and start the scheduler."""
    from app.models.reminder import Reminder  # deferred to avoid circular imports

    try:
        reminders = await Reminder.find(Reminder.enabled == True).to_list()  # noqa: E712
        for reminder in reminders:
            user_id = str(reminder.user_id)
            await add_reminder_job(user_id=user_id, hour=reminder.hour)
        logger.info("Rehydrated %d reminder jobs", len(reminders))
    except Exception:
        logger.exception("Failed to rehydrate reminder jobs from database")

    if not scheduler.running:
        scheduler.start()
        logger.info("Scheduler started")


def stop_scheduler() -> None:
    """Shut down the scheduler gracefully."""
    try:
        if scheduler.running:
            scheduler.shutdown(wait=False)
            logger.info("Scheduler shut down")
    except Exception:
        logger.exception("Error shutting down scheduler")


async def add_reminder_job(user_id: str, hour: int) -> None:
    """Add (or replace) a daily cron job that fires at *hour* UTC for *user_id*."""
    job_id = f"reminder_{user_id}"
    try:
        scheduler.add_job(
            send_reminder,
            trigger="cron",
            hour=hour,
            minute=0,
            id=job_id,
            replace_existing=True,
            kwargs={"user_id": user_id},
        )
        logger.info("Scheduled reminder job %s at %02d:00 UTC", job_id, hour)
    except Exception:
        logger.exception("Failed to add reminder job %s", job_id)


async def remove_reminder_job(user_id: str) -> None:
    """Remove the reminder job for *user_id* if it exists."""
    job_id = f"reminder_{user_id}"
    try:
        scheduler.remove_job(job_id)
        logger.info("Removed reminder job %s", job_id)
    except Exception:
        logger.warning("Reminder job %s not found or already removed", job_id)


async def send_reminder(user_id: str) -> None:
    """Placeholder — log that a reminder would be sent.

    In production this would dispatch an email or push notification.
    """
    logger.info("Reminder triggered for user %s (email stub — not sent)", user_id)
