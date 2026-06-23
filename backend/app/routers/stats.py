"""Statistics router."""

import logging
from datetime import datetime, timezone
from typing import Annotated

from fastapi import APIRouter, Depends, Query

from app.core.security import get_current_user
from app.schemas.stats import StatsResponse
from app.services import stats_service

logger = logging.getLogger(__name__)

router = APIRouter(tags=["stats"])


@router.get("/", response_model=StatsResponse)
async def get_stats(
    user_id: Annotated[str, Depends(get_current_user)],
    from_date: str | None = Query(default=None, alias="from"),
    to_date: str | None = Query(default=None, alias="to"),
) -> StatsResponse:
    """Get aggregated reading statistics for the authenticated user."""
    parsed_from: datetime | None = None
    parsed_to: datetime | None = None

    if from_date is not None:
        parsed_from = datetime.strptime(from_date, "%Y-%m-%d").replace(
            tzinfo=timezone.utc,
        )
    if to_date is not None:
        parsed_to = datetime.strptime(to_date, "%Y-%m-%d").replace(
            tzinfo=timezone.utc,
        )

    return await stats_service.get_stats(
        user_id=user_id,
        from_date=parsed_from,
        to_date=parsed_to,
    )
