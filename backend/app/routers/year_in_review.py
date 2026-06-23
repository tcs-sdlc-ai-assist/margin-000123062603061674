"""Year-in-review router."""

import logging
from typing import Annotated

from fastapi import APIRouter, Depends

from app.core.security import get_current_user
from app.schemas.year_in_review import YearInReviewResponse
from app.services import year_in_review_service

logger = logging.getLogger(__name__)

router = APIRouter(tags=["year-in-review"])


@router.get("/{year}", response_model=YearInReviewResponse)
async def get_year_in_review(
    year: int,
    user_id: Annotated[str, Depends(get_current_user)],
) -> YearInReviewResponse:
    """Get a summary of the user's reading year."""
    return await year_in_review_service.get_or_generate(user_id=user_id, year=year)
