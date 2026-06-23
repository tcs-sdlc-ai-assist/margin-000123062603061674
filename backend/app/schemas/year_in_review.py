"""Year-in-review response schema."""

from datetime import datetime

from app.schemas.common import MongoResponse


class YearInReviewResponse(MongoResponse):
    """Cached year-in-review summary for a user."""

    user_id: str
    year: int
    summary: dict
    generated_at: datetime
