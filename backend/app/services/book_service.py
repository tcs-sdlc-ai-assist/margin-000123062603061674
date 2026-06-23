"""Book search and persistence service."""

import logging

from app.models.book import Book
from app.repositories import book_repository
from app.schemas.book import BookSearchResult
from app.services.external_book_api import external_book_api
from app.utils.cache import book_search_cache

logger = logging.getLogger(__name__)


async def search_books(
    query: str,
    source: str = "openlibrary",
) -> list[BookSearchResult]:
    """Search for books, using the in-memory cache when possible."""
    cache_key = f"{source}:{query}"
    cached = await book_search_cache.get(cache_key)
    if cached is not None:
        logger.debug("Cache hit for key=%s", cache_key)
        return [BookSearchResult(**item) for item in cached]

    raw_results = await external_book_api.search(query, source=source)
    # Cache the raw dicts so they serialise cleanly
    await book_search_cache.set(cache_key, raw_results)
    return [BookSearchResult(**item) for item in raw_results]


async def get_or_create_book(book_data: dict) -> Book:
    """Ensure a book exists in the database and return it."""
    book_id = book_data.get("book_id", "")
    title = book_data.get("title", "Unknown")
    author = book_data.get("author", "Unknown")

    extra_fields: dict = {}
    for key in ("page_count", "cover_url", "source", "genres"):
        if key in book_data and book_data[key] is not None:
            extra_fields[key] = book_data[key]

    return await book_repository.get_or_create(
        book_id=book_id,
        title=title,
        author=author,
        **extra_fields,
    )
