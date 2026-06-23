"""Margin API — FastAPI application entry point."""

import logging
from contextlib import asynccontextmanager
from typing import AsyncGenerator

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.database import close_db, init_db
from app.routers import (
    auth,
    books,
    goals,
    health,
    highlights,
    import_router,
    library,
    reminders,
    sessions,
    shelves,
    stats,
    year_in_review,
)
from app.utils.exceptions import register_exception_handlers

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    """Startup / shutdown lifecycle for the Margin API."""
    # Startup
    await init_db()
    logger.info("Database initialised")

    # Start the APScheduler reminder scheduler
    from app.scheduler import start_scheduler  # noqa: E402 — deferred to avoid circular imports

    await start_scheduler()
    logger.info("Scheduler started")

    yield

    # Shutdown
    from app.scheduler import stop_scheduler  # noqa: E402

    stop_scheduler()
    logger.info("Scheduler stopped")
    await close_db()
    logger.info("Database connection closed")


app = FastAPI(
    title="Margin API",
    description="A calm, private home for your reading life",
    version="1.0.0",
    lifespan=lifespan,
)

# ── CORS ──────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Exception handlers ────────────────────────────────────────────────────────
register_exception_handlers(app)

# ── Routers ───────────────────────────────────────────────────────────────────
app.include_router(health.router, prefix="/api", tags=["health"])
app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(books.router, prefix="/api/books", tags=["books"])
app.include_router(library.router, prefix="/api/library", tags=["library"])
app.include_router(sessions.router, prefix="/api/library", tags=["sessions"])
app.include_router(highlights.router, prefix="/api/library", tags=["highlights"])
app.include_router(shelves.router, prefix="/api/shelves", tags=["shelves"])
app.include_router(goals.router, prefix="/api/goals", tags=["goals"])
app.include_router(stats.router, prefix="/api/stats", tags=["stats"])
app.include_router(reminders.router, prefix="/api/reminders", tags=["reminders"])
app.include_router(
    year_in_review.router, prefix="/api/year-in-review", tags=["year-in-review"]
)
app.include_router(import_router.router, prefix="/api/import", tags=["import"])
