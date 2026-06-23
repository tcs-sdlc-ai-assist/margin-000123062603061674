"""Adapter for external book search APIs (Open Library, Google Books)."""

import logging
import time

import httpx

from app.core.config import settings

logger = logging.getLogger(__name__)

_TIMEOUT = 5.0  # seconds
_CIRCUIT_THRESHOLD = 5
_CIRCUIT_COOLDOWN = 60  # seconds


class _CircuitState:
    """Per-source circuit breaker state."""

    def __init__(self) -> None:
        self.failures: int = 0
        self.last_failure: float = 0.0

    def record_failure(self) -> None:
        self.failures += 1
        self.last_failure = time.monotonic()

    def reset(self) -> None:
        self.failures = 0
        self.last_failure = 0.0

    @property
    def is_open(self) -> bool:
        if self.failures < _CIRCUIT_THRESHOLD:
            return False
        elapsed = time.monotonic() - self.last_failure
        if elapsed > _CIRCUIT_COOLDOWN:
            # Half-open: allow a retry
            self.reset()
            return False
        return True


class ExternalBookAPIAdapter:
    """Unified adapter for searching books across external APIs."""

    def __init__(self) -> None:
        self._circuits: dict[str, _CircuitState] = {
            "openlibrary": _CircuitState(),
            "googlebooks": _CircuitState(),
        }

    # ------------------------------------------------------------------
    # Open Library
    # ------------------------------------------------------------------

    async def search_open_library(
        self,
        query: str,
        limit: int = 20,
    ) -> list[dict]:
        """Search Open Library and return normalised results."""
        url = f"{settings.OPEN_LIBRARY_API_URL}/search.json"
        params = {"q": query, "limit": limit}

        async with httpx.AsyncClient(timeout=_TIMEOUT) as client:
            resp = await client.get(url, params=params)
            resp.raise_for_status()

        data = resp.json()
        docs: list[dict] = data.get("docs", [])
        results: list[dict] = []
        for doc in docs:
            cover_id = doc.get("cover_i")
            cover_url = (
                f"https://covers.openlibrary.org/b/id/{cover_id}-M.jpg"
                if cover_id
                else None
            )
            results.append(
                {
                    "book_id": f"ol:{doc.get('key', '')}",
                    "title": doc.get("title", "Unknown"),
                    "author": ", ".join(doc.get("author_name", ["Unknown"])),
                    "page_count": doc.get("number_of_pages_median"),
                    "cover_url": cover_url,
                    "source": "openlibrary",
                    "genres": doc.get("subject", [])[:5],
                }
            )
        return results

    # ------------------------------------------------------------------
    # Google Books
    # ------------------------------------------------------------------

    async def search_google_books(
        self,
        query: str,
        limit: int = 20,
    ) -> list[dict]:
        """Search Google Books and return normalised results."""
        url = "https://www.googleapis.com/books/v1/volumes"
        params: dict[str, str | int] = {"q": query, "maxResults": limit}
        api_key = settings.GOOGLE_BOOKS_API_KEY
        if api_key:
            params["key"] = api_key

        async with httpx.AsyncClient(timeout=_TIMEOUT) as client:
            resp = await client.get(url, params=params)
            resp.raise_for_status()

        data = resp.json()
        items: list[dict] = data.get("items", [])
        results: list[dict] = []
        for item in items:
            info = item.get("volumeInfo", {})
            image_links = info.get("imageLinks", {})
            results.append(
                {
                    "book_id": f"gb:{item.get('id', '')}",
                    "title": info.get("title", "Unknown"),
                    "author": ", ".join(info.get("authors", ["Unknown"])),
                    "page_count": info.get("pageCount"),
                    "cover_url": image_links.get("thumbnail"),
                    "source": "googlebooks",
                    "genres": info.get("categories", [])[:5],
                }
            )
        return results

    # ------------------------------------------------------------------
    # Unified search with circuit breaker + fallback
    # ------------------------------------------------------------------

    async def search(
        self,
        query: str,
        source: str = "openlibrary",
    ) -> list[dict]:
        """Search the *primary* source; fall back to the other on failure."""
        primary = source if source in self._circuits else "openlibrary"
        fallback = "googlebooks" if primary == "openlibrary" else "openlibrary"

        for src in (primary, fallback):
            circuit = self._circuits[src]
            if circuit.is_open:
                logger.warning("Circuit open for %s — skipping", src)
                continue

            try:
                if src == "openlibrary":
                    results = await self.search_open_library(query)
                else:
                    results = await self.search_google_books(query)
                circuit.reset()
                return results
            except (httpx.HTTPStatusError, httpx.ConnectError, httpx.TimeoutException) as exc:
                logger.warning("External API error (%s): %s", src, exc)
                circuit.record_failure()
            except Exception as exc:
                logger.error("Unexpected error from %s: %s", src, exc)
                circuit.record_failure()

        logger.error("All external book sources failed for query='%s'", query)
        return []


# Module-level singleton
external_book_api = ExternalBookAPIAdapter()
