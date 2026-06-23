"""Custom application exceptions and FastAPI exception handlers."""

import logging

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

logger = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
# Base exception
# ---------------------------------------------------------------------------

class AppException(Exception):
    """Base exception carrying a machine-readable code and HTTP status."""

    def __init__(
        self,
        code: str,
        message: str,
        status_code: int = 400,
    ) -> None:
        super().__init__(message)
        self.code = code
        self.message = message
        self.status_code = status_code


# ---------------------------------------------------------------------------
# Concrete exception subclasses
# ---------------------------------------------------------------------------

class ValidationError(AppException):
    """Input validation failure (400)."""

    def __init__(self, code: str = "VALIDATION_ERROR", message: str = "Validation error") -> None:
        super().__init__(code=code, message=message, status_code=400)


class NotFoundError(AppException):
    """Requested resource does not exist (404)."""

    def __init__(self, code: str = "NOT_FOUND", message: str = "Resource not found") -> None:
        super().__init__(code=code, message=message, status_code=404)


class ConflictError(AppException):
    """Resource conflict, e.g. duplicate entry (409)."""

    def __init__(self, code: str = "CONFLICT", message: str = "Resource conflict") -> None:
        super().__init__(code=code, message=message, status_code=409)


class AuthenticationError(AppException):
    """Authentication failure (401)."""

    def __init__(self, code: str = "AUTHENTICATION_ERROR", message: str = "Authentication failed") -> None:
        super().__init__(code=code, message=message, status_code=401)


class RateLimitError(AppException):
    """Rate limit exceeded (429)."""

    def __init__(self, code: str = "RATE_LIMIT_EXCEEDED", message: str = "Rate limit exceeded") -> None:
        super().__init__(code=code, message=message, status_code=429)


class ImportJobError(AppException):
    """Internal import-job failure (500)."""

    def __init__(self, code: str = "IMPORT_JOB_ERROR", message: str = "Import job failed") -> None:
        super().__init__(code=code, message=message, status_code=500)


# ---------------------------------------------------------------------------
# FastAPI exception handlers
# ---------------------------------------------------------------------------

async def app_exception_handler(request: Request, exc: AppException) -> JSONResponse:
    """Convert an :class:`AppException` into a structured JSON error response."""
    logger.warning("AppException %s [%d]: %s", exc.code, exc.status_code, exc.message)
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": {
                "code": exc.code,
                "message": exc.message,
            },
        },
    )


def register_exception_handlers(app: FastAPI) -> None:
    """Register all custom exception handlers on the FastAPI *app*."""
    app.add_exception_handler(AppException, app_exception_handler)  # type: ignore[arg-type]
