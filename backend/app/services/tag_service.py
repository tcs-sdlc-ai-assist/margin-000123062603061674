"""Tag validation utilities."""

import html
import logging
import re

from app.utils.exceptions import ValidationError

logger = logging.getLogger(__name__)

_MAX_TAGS = 10
_MAX_TAG_LENGTH = 32
_HTML_TAG_RE = re.compile(r"<[^>]+>")


def validate_tags(tags: list[str]) -> list[str]:
    """Validate, sanitise and deduplicate a list of tags.

    Rules:
    - Maximum 10 tags.
    - Each tag at most 32 characters after stripping whitespace.
    - No HTML content.
    - Duplicates are removed (case-preserved, first occurrence wins).
    """
    cleaned: list[str] = []
    seen: set[str] = set()

    for raw in tags:
        tag = raw.strip()
        if not tag:
            continue

        # Strip any HTML tags
        tag = _HTML_TAG_RE.sub("", tag)
        tag = html.unescape(tag).strip()

        if not tag:
            continue

        if len(tag) > _MAX_TAG_LENGTH:
            raise ValidationError(
                code="TAG_TOO_LONG",
                message=f"Tag exceeds {_MAX_TAG_LENGTH} characters: '{tag[:40]}…'",
            )

        lower = tag.lower()
        if lower in seen:
            continue
        seen.add(lower)
        cleaned.append(tag)

    if len(cleaned) > _MAX_TAGS:
        raise ValidationError(
            code="TOO_MANY_TAGS",
            message=f"Maximum {_MAX_TAGS} tags allowed",
        )

    return cleaned
