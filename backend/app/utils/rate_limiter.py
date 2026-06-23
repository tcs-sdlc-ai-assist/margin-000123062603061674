"""In-memory sliding-window rate limiter (no Redis dependency)."""

import asyncio
import time
from typing import Any

from app.utils.exceptions import RateLimitError


class RateLimiter:
    """Async-safe sliding-window rate limiter backed by an in-memory dict."""

    def __init__(self, max_requests: int, window_seconds: int = 60) -> None:
        self._max_requests = max_requests
        self._window_seconds = window_seconds
        self._requests: dict[str, list[float]] = {}
        self._lock = asyncio.Lock()
        self._cleanup_counter = 0
        self._cleanup_interval = 100  # run cleanup every N checks

    async def check(self, key: str) -> bool:
        """Return ``True`` if the request is allowed, ``False`` if rate-limited."""
        now = time.monotonic()
        async with self._lock:
            self._cleanup_counter += 1
            if self._cleanup_counter >= self._cleanup_interval:
                self._cleanup_expired(now)
                self._cleanup_counter = 0

            timestamps = self._requests.get(key, [])
            # Keep only timestamps within the current window
            cutoff = now - self._window_seconds
            timestamps = [ts for ts in timestamps if ts > cutoff]

            if len(timestamps) >= self._max_requests:
                self._requests[key] = timestamps
                return False

            timestamps.append(now)
            self._requests[key] = timestamps
            return True

    def _cleanup_expired(self, now: float) -> None:
        """Remove entries whose timestamps have all fallen outside the window."""
        cutoff = now - self._window_seconds
        keys_to_delete: list[str] = []
        for key, timestamps in self._requests.items():
            active = [ts for ts in timestamps if ts > cutoff]
            if active:
                self._requests[key] = active
            else:
                keys_to_delete.append(key)
        for key in keys_to_delete:
            del self._requests[key]


# ---------------------------------------------------------------------------
# Module-level singleton instances
# ---------------------------------------------------------------------------

login_limiter = RateLimiter(max_requests=5, window_seconds=60)
search_limiter = RateLimiter(max_requests=10, window_seconds=60)
general_limiter = RateLimiter(max_requests=60, window_seconds=60)


# ---------------------------------------------------------------------------
# Convenience helper
# ---------------------------------------------------------------------------

async def check_rate_limit(limiter: RateLimiter, key: str) -> None:
    """Raise :class:`RateLimitError` when *key* exceeds the limiter's quota."""
    allowed = await limiter.check(key)
    if not allowed:
        raise RateLimitError()
