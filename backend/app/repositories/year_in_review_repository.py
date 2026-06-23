"""Repository layer for YearInReview documents."""

import logging
from datetime import datetime, timezone
from typing import Any

from beanie import PydanticObjectId
from pymongo.errors import DuplicateKeyError

from app.models.year_in_review import YearInReview

logger = logging.getLogger(__name__)


async def create_or_update(
    user_id: str,
    year: int,
    summary: dict[str, Any],
) -> YearInReview:
    """Create or update the year-in-review summary for a user/year."""
    existing = await YearInReview.find_one(
        YearInReview.user_id == PydanticObjectId(user_id),
        YearInReview.year == year,
    )
    if existing is not None:
        await existing.set(
            {
                "summary": summary,
                "generated_at": datetime.now(tz=timezone.utc),
            },
        )
        return existing

    record = YearInReview(
        user_id=PydanticObjectId(user_id),
        year=year,
        summary=summary,
    )
    try:
        await record.insert()
    except DuplicateKeyError:
        # Race condition: another request created it between our check and insert
        found = await YearInReview.find_one(
            YearInReview.user_id == PydanticObjectId(user_id),
            YearInReview.year == year,
        )
        if found is not None:
            await found.set(
                {
                    "summary": summary,
                    "generated_at": datetime.now(tz=timezone.utc),
                },
            )
            return found
        raise  # pragma: no cover
    return record


async def get_by_user_year(user_id: str, year: int) -> YearInReview | None:
    """Return the year-in-review for a specific user and year, or None."""
    return await YearInReview.find_one(
        YearInReview.user_id == PydanticObjectId(user_id),
        YearInReview.year == year,
    )
