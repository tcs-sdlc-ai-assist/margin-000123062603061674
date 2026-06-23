"""Reading statistics aggregation service."""

import logging
from collections import Counter, defaultdict
from datetime import datetime, timezone

from app.repositories import book_repository, library_repository, session_repository
from app.schemas.stats import GenreCount, RatingCount, StatsResponse, StreakDay

logger = logging.getLogger(__name__)


async def get_stats(
    user_id: str,
    from_date: datetime | None = None,
    to_date: datetime | None = None,
) -> StatsResponse:
    """Compute aggregated reading statistics for a user."""
    # Fetch all library entries for the user (unfiltered by date)
    entries, _ = await library_repository.get_entries(
        user_id=user_id,
        shelf=None,
        tag=None,
        query=None,
        page=1,
        page_size=10000,
    )

    # Fetch sessions (optionally filtered by date range)
    sessions = await session_repository.get_sessions_for_user(
        user_id=user_id,
        from_date=from_date,
        to_date=to_date,
    )

    # ---- books_read: count entries on the "finished" shelf ----
    books_read = sum(1 for e in entries if e.shelf == "finished")

    # ---- pages_read: sum of all session pages ----
    pages_read = sum(s.pages_read for s in sessions)

    # ---- sessions_count ----
    sessions_count = len(sessions)

    # ---- avg_pages_per_day ----
    if sessions:
        day_pages: dict[str, int] = defaultdict(int)
        for s in sessions:
            day_key = s.date.strftime("%Y-%m-%d")
            day_pages[day_key] += s.pages_read
        total_days = len(day_pages) or 1
        avg_pages_per_day = round(pages_read / total_days, 2)
    else:
        avg_pages_per_day = 0.0

    # ---- genre_distribution ----
    genre_counter: Counter[str] = Counter()
    for entry in entries:
        book = await book_repository.find_by_book_id(entry.book_id)
        if book and book.genres:
            for genre in book.genres:
                genre_counter[genre] += 1

    genre_distribution = [
        GenreCount(genre=g, count=c)
        for g, c in genre_counter.most_common()
    ]

    # ---- ratings_histogram ----
    rating_counter: Counter[int] = Counter()
    for entry in entries:
        if entry.rating is not None:
            rating_counter[entry.rating] += 1

    ratings_histogram = [
        RatingCount(rating=r, count=rating_counter.get(r, 0))
        for r in range(1, 6)
    ]

    # ---- streak_heatmap ----
    day_pages_map: dict[str, int] = defaultdict(int)
    for s in sessions:
        day_key = s.date.strftime("%Y-%m-%d")
        day_pages_map[day_key] += s.pages_read

    streak_heatmap = [
        StreakDay(date=d, pages=p)
        for d, p in sorted(day_pages_map.items())
    ]

    # ---- current_streak & longest_streak ----
    current_streak, longest_streak = _compute_streaks(sorted(day_pages_map.keys()))

    return StatsResponse(
        books_read=books_read,
        pages_read=pages_read,
        sessions_count=sessions_count,
        avg_pages_per_day=avg_pages_per_day,
        genre_distribution=genre_distribution,
        ratings_histogram=ratings_histogram,
        streak_heatmap=streak_heatmap,
        current_streak=current_streak,
        longest_streak=longest_streak,
    )


def _compute_streaks(sorted_dates: list[str]) -> tuple[int, int]:
    """Compute current and longest consecutive-day streaks from sorted date strings."""
    if not sorted_dates:
        return 0, 0

    from datetime import timedelta

    dates = [datetime.strptime(d, "%Y-%m-%d").date() for d in sorted_dates]
    today = datetime.now(tz=timezone.utc).date()

    longest = 1
    current = 1

    for i in range(1, len(dates)):
        if dates[i] - dates[i - 1] == timedelta(days=1):
            current += 1
            longest = max(longest, current)
        else:
            current = 1

    # current_streak: only counts if the streak reaches today or yesterday
    streak_from_end = 1
    for i in range(len(dates) - 1, 0, -1):
        if dates[i] - dates[i - 1] == timedelta(days=1):
            streak_from_end += 1
        else:
            break

    last_date = dates[-1]
    if last_date < today - timedelta(days=1):
        streak_from_end = 0

    longest = max(longest, 1)
    return streak_from_end, longest
