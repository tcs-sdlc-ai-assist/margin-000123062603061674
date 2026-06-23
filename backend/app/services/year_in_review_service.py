"""Year-in-review generation and caching service."""

import logging
from datetime import datetime, timezone

from app.repositories import (
    book_repository,
    library_repository,
    year_in_review_repository,
)
from app.schemas.year_in_review import YearInReviewResponse
from app.services.stats_service import get_stats

logger = logging.getLogger(__name__)


async def get_or_generate(
    user_id: str,
    year: int,
) -> YearInReviewResponse:
    """Return a cached year-in-review or generate a fresh one."""
    existing = await year_in_review_repository.get_by_user_year(user_id, year)
    if existing is not None:
        return YearInReviewResponse.model_validate(existing)

    # Generate from stats + highlights
    from_date = datetime(year, 1, 1, tzinfo=timezone.utc)
    to_date = datetime(year, 12, 31, 23, 59, 59, tzinfo=timezone.utc)

    stats = await get_stats(user_id, from_date=from_date, to_date=to_date)

    # Gather top-rated books
    entries, _ = await library_repository.get_entries(
        user_id=user_id,
        shelf=None,
        tag=None,
        query=None,
        page=1,
        page_size=10000,
    )

    top_books: list[dict] = []
    for entry in sorted(entries, key=lambda e: e.rating or 0, reverse=True)[:5]:
        book = await book_repository.find_by_book_id(entry.book_id)
        if book:
            top_books.append(
                {
                    "title": book.title,
                    "author": book.author,
                    "rating": entry.rating,
                }
            )

    summary = {
        "books_read": stats.books_read,
        "pages_read": stats.pages_read,
        "sessions_count": stats.sessions_count,
        "avg_pages_per_day": stats.avg_pages_per_day,
        "current_streak": stats.current_streak,
        "longest_streak": stats.longest_streak,
        "genre_distribution": [g.model_dump() for g in stats.genre_distribution],
        "ratings_histogram": [r.model_dump() for r in stats.ratings_histogram],
        "top_books": top_books,
    }

    record = await year_in_review_repository.create_or_update(
        user_id=user_id,
        year=year,
        summary=summary,
    )
    return YearInReviewResponse.model_validate(record)
