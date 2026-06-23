"""Repository layer for Goal documents."""

import logging
from datetime import datetime, timezone
from typing import Any

from beanie import PydanticObjectId

from app.models.goal import Goal

logger = logging.getLogger(__name__)


async def create_or_get(
    user_id: str,
    year: int,
    goal_books: int | None = None,
    goal_pages: int | None = None,
) -> Goal:
    """Return the existing goal for the user/year, or create a new one."""
    existing = await Goal.find_one(
        Goal.user_id == PydanticObjectId(user_id),
        Goal.year == year,
    )
    if existing is not None:
        return existing

    goal = Goal(
        user_id=PydanticObjectId(user_id),
        year=year,
        goal_books=goal_books,
        goal_pages=goal_pages,
    )
    await goal.insert()
    return goal


async def update(user_id: str, year: int, **updates: Any) -> Goal | None:
    """Apply partial updates to a goal for the given user/year."""
    goal = await Goal.find_one(
        Goal.user_id == PydanticObjectId(user_id),
        Goal.year == year,
    )
    if goal is None:
        return None

    updates["updated_at"] = datetime.now(tz=timezone.utc)
    await goal.set(updates)
    return goal


async def get_by_user_year(user_id: str, year: int) -> Goal | None:
    """Return the goal for a specific user and year, or None."""
    return await Goal.find_one(
        Goal.user_id == PydanticObjectId(user_id),
        Goal.year == year,
    )
