"""Reading goal service."""

import logging

from app.repositories import goal_repository
from app.schemas.goal import CreateGoalRequest, GoalResponse, UpdateGoalRequest
from app.services.stats_service import get_stats
from app.utils.exceptions import ConflictError, NotFoundError

logger = logging.getLogger(__name__)


async def get_goal(user_id: str, year: int) -> GoalResponse:
    """Return the goal for a user/year, enriched with progress from stats."""
    goal = await goal_repository.get_by_user_year(user_id, year)
    if goal is None:
        raise NotFoundError(message=f"No goal found for year {year}")

    stats = await get_stats(user_id)
    resp = GoalResponse.model_validate(goal)
    resp.books_completed = stats.books_read
    resp.pages_read = stats.pages_read
    return resp


async def create_goal(
    user_id: str,
    year: int,
    request: CreateGoalRequest,
) -> GoalResponse:
    """Create a reading goal for the given year."""
    existing = await goal_repository.get_by_user_year(user_id, year)
    if existing is not None:
        raise ConflictError(message=f"Goal for year {year} already exists")

    goal = await goal_repository.create_or_get(
        user_id=user_id,
        year=year,
        goal_books=request.goal_books,
        goal_pages=request.goal_pages,
    )

    stats = await get_stats(user_id)
    resp = GoalResponse.model_validate(goal)
    resp.books_completed = stats.books_read
    resp.pages_read = stats.pages_read
    return resp


async def update_goal(
    user_id: str,
    year: int,
    request: UpdateGoalRequest,
) -> GoalResponse:
    """Update an existing reading goal."""
    update_data: dict = {}
    if request.goal_books is not None:
        update_data["goal_books"] = request.goal_books
    if request.goal_pages is not None:
        update_data["goal_pages"] = request.goal_pages

    if not update_data:
        return await get_goal(user_id, year)

    goal = await goal_repository.update(user_id, year, **update_data)
    if goal is None:
        raise NotFoundError(message=f"No goal found for year {year}")

    stats = await get_stats(user_id)
    resp = GoalResponse.model_validate(goal)
    resp.books_completed = stats.books_read
    resp.pages_read = stats.pages_read
    return resp
