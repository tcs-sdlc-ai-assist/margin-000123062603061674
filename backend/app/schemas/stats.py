"""Statistics response schemas."""

from pydantic import BaseModel


class GenreCount(BaseModel):
    """Genre name with its book count."""

    genre: str
    count: int


class RatingCount(BaseModel):
    """Rating value with its book count."""

    rating: int
    count: int


class StreakDay(BaseModel):
    """Single day in the streak heatmap."""

    date: str
    pages: int


class StatsResponse(BaseModel):
    """Aggregated reading statistics for a user."""

    books_read: int
    pages_read: int
    sessions_count: int
    avg_pages_per_day: float
    genre_distribution: list[GenreCount] = []
    ratings_histogram: list[RatingCount] = []
    streak_heatmap: list[StreakDay] = []
    current_streak: int
    longest_streak: int
