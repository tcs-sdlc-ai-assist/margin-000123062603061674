"""In-memory TTL cache for book search results."""

import asyncio
import time
from typing import Any


class InMemoryCache:
    """Async-safe in-memory cache with per-entry TTL expiration."""

    def __init__(self, ttl_seconds: int = 86400) -> None:
        self._store: dict[str, dict[str, Any]] = {}
        self._lock = asyncio.Lock()
        self._ttl = ttl_seconds

    async def get(self, key: str) -> Any | None:
        """Return cached value if present and not expired, otherwise ``None``."""
        async with self._lock:
            entry = self._store.get(key)
            if entry is None:
                return None
            if self._is_expired(entry):
                del self._store[key]
                return None
            return entry["value"]

    async def set(self, key: str, value: Any) -> None:
        """Store *value* under *key* with the current timestamp."""
        async with self._lock:
            self._store[key] = {
                "value": value,
                "timestamp": time.monotonic(),
            }

    async def invalidate(self, key: str) -> None:
        """Remove a single key from the cache."""
        async with self._lock:
            self._store.pop(key, None)

    async def clear(self) -> None:
        """Remove all entries from the cache."""
        async with self._lock:
            self._store.clear()

    def _is_expired(self, entry: dict[str, Any]) -> bool:
        """Return ``True`` when *entry* has exceeded the TTL."""
        return (time.monotonic() - entry["timestamp"]) > self._ttl


# Module-level singleton used by the book-search layer.
book_search_cache = InMemoryCache()
