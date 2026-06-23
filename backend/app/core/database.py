"""MongoDB connection management via Motor + Beanie."""

import logging
from contextlib import asynccontextmanager
from typing import AsyncGenerator

from beanie import init_beanie
from motor.motor_asyncio import AsyncIOMotorClient

from app.core.config import settings
from app.models.book import Book
from app.models.goal import Goal
from app.models.highlight import Highlight
from app.models.import_job import ImportJob
from app.models.library_entry import LibraryEntry
from app.models.reading_session import ReadingSession
from app.models.reminder import Reminder
from app.models.shelf import Shelf
from app.models.user import User
from app.models.year_in_review import YearInReview

logger = logging.getLogger(__name__)

db_client: AsyncIOMotorClient | None = None


async def init_db() -> None:
    """Create the Motor client and initialise Beanie with all document models."""
    global db_client  # noqa: PLW0603
    db_client = AsyncIOMotorClient(settings.MONGODB_URL)
    database = db_client.get_default_database()
    await init_beanie(
        database=database,
        document_models=[
            User,
            Book,
            LibraryEntry,
            ReadingSession,
            Highlight,
            Shelf,
            Goal,
            Reminder,
            ImportJob,
            YearInReview,
        ],
        allow_index_dropping=True,
    )
    logger.info("MongoDB connection established")


async def close_db() -> None:
    """Close the Motor client gracefully."""
    global db_client  # noqa: PLW0603
    if db_client is not None:
        db_client.close()
        db_client = None
        logger.info("MongoDB connection closed")


@asynccontextmanager
async def lifespan(_app: object) -> AsyncGenerator[None, None]:
    """FastAPI lifespan context manager — startup / shutdown."""
    await init_db()
    try:
        yield
    finally:
        await close_db()
