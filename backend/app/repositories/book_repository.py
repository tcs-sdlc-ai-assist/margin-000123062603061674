"""Repository layer for Book documents."""

import logging
from typing import Any

from app.models.book import Book

logger = logging.getLogger(__name__)


async def get_or_create(
    book_id: str,
    title: str,
    author: str,
    **kwargs: Any,
) -> Book:
    """Return the existing book by *book_id*, or create a new one."""
    existing = await Book.find_one(Book.book_id == book_id)
    if existing is not None:
        return existing

    book = Book(book_id=book_id, title=title, author=author, **kwargs)
    await book.insert()
    return book


async def find_by_book_id(book_id: str) -> Book | None:
    """Return the book with the given external *book_id*, or None."""
    return await Book.find_one(Book.book_id == book_id)


async def search_text(query: str, limit: int = 20) -> list[Book]:
    """Search books by title or author using a case-insensitive regex.

    Returns at most *limit* results.
    """
    import re

    safe_query = re.escape(query)
    pattern = {"$regex": safe_query, "$options": "i"}
    results = (
        await Book.find(
            {"$or": [{"title": pattern}, {"author": pattern}]},
        )
        .limit(limit)
        .to_list()
    )
    return results
