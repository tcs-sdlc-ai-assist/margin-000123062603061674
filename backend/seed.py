"""Seed script for demo data.

Run from the backend directory:
    python -m seed
"""

import asyncio
import logging
from datetime import datetime, timedelta, timezone

from app.core.database import close_db, init_db
from app.core.security import hash_password
from app.models.book import Book
from app.models.goal import Goal
from app.models.library_entry import LibraryEntry
from app.models.reading_session import ReadingSession
from app.models.user import User

logger = logging.getLogger(__name__)

DEMO_EMAIL = "test@margin.app"
DEMO_PASSWORD = "Password123!"


async def seed() -> None:
    """Insert demo data into the database (idempotent)."""
    await init_db()

    # Check for existing demo user
    existing = await User.find_one(User.email == DEMO_EMAIL)
    if existing:
        print("Demo user already exists — skipping seed.")
        await close_db()
        return

    # ── Demo user ─────────────────────────────────────────────────────────
    user = User(
        email=DEMO_EMAIL,
        password_hash=hash_password(DEMO_PASSWORD),
    )
    await user.insert()

    # ── Sample books ──────────────────────────────────────────────────────
    books_data = [
        {
            "book_id": "OL123W",
            "title": "The Great Gatsby",
            "author": "F. Scott Fitzgerald",
            "page_count": 180,
            "cover_url": "https://covers.openlibrary.org/b/id/8432047-L.jpg",
            "source": "openlibrary",
            "genres": ["Fiction", "Classic"],
        },
        {
            "book_id": "OL456W",
            "title": "1984",
            "author": "George Orwell",
            "page_count": 328,
            "cover_url": "https://covers.openlibrary.org/b/id/12645114-L.jpg",
            "source": "openlibrary",
            "genres": ["Fiction", "Dystopian"],
        },
        {
            "book_id": "OL789W",
            "title": "Sapiens",
            "author": "Yuval Noah Harari",
            "page_count": 443,
            "cover_url": "https://covers.openlibrary.org/b/id/8479576-L.jpg",
            "source": "openlibrary",
            "genres": ["Non-Fiction", "History"],
        },
    ]

    books: list[Book] = []
    for bd in books_data:
        book = Book(**bd)
        await book.insert()
        books.append(book)

    # ── Library entries ───────────────────────────────────────────────────
    shelves = ["finished", "reading", "want-to-read"]
    entries: list[LibraryEntry] = []
    for idx, book in enumerate(books):
        entry = LibraryEntry(
            user_id=user.id,
            book_id=book.book_id,
            shelf=shelves[idx],
            rating=5 if idx == 0 else None,
            current_page=book.page_count if idx == 0 else (150 if idx == 1 else 0),
        )
        await entry.insert()
        entries.append(entry)

    # ── Reading sessions for the finished book ────────────────────────────
    session_count = 10
    for day in range(session_count):
        session = ReadingSession(
            entry_id=entries[0].id,
            date=datetime.now(tz=timezone.utc) - timedelta(days=session_count - day),
            pages_read=18,
            minutes=30,
            current_page=18 * (day + 1),
        )
        await session.insert()

    # ── Annual reading goal ───────────────────────────────────────────────
    goal = Goal(
        user_id=user.id,
        year=datetime.now(tz=timezone.utc).year,
        goal_books=24,
        goal_pages=5000,
    )
    await goal.insert()

    print(
        f"Seeded: 1 user ({DEMO_EMAIL} / {DEMO_PASSWORD}), "
        f"{len(books)} books, {len(entries)} entries, "
        f"{session_count} sessions, 1 goal"
    )
    await close_db()


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    asyncio.run(seed())
