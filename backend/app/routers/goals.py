"""Reading goals router."""

import logging
from typing import Annotated

from fastapi import APIRouter, Depends

from app.core.security import get_current_user
from app.schemas.goal import CreateGoalRequest, GoalResponse, UpdateGoalRequest
from app.services import goal_service

logger = logging.getLogger(__name__)

router = APIRouter(tags=["goals"])


@router.get("/{year}", response_model=GoalResponse)
async def get_goal(
    year: int,
    user_id: Annotated[str, Depends(get_current_user)],
) -> GoalResponse:
    """Get the user's reading goal and progress for a given year."""
    return await goal_service.get_goal(user_id=user_id, year=year)


@router.post("/{year}", status_code=201, response_model=GoalResponse)
async def create_goal(
    year: int,
    body: CreateGoalRequest,
    user_id: Annotated[str, Depends(get_current_user)],
) -> GoalResponse:
    """Create a reading goal for a year."""
    return await goal_service.create_goal(user_id=user_id, year=year, request=body)


@router.patch("/{year}", response_model=GoalResponse)
async def update_goal(
    year: int,
    body: UpdateGoalRequest,
    user_id: Annotated[str, Depends(get_current_user)],
) -> GoalResponse:
    """Update an existing reading goal."""
    return await goal_service.update_goal(user_id=user_id, year=year, request=body)
