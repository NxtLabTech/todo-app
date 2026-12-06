import html

import bleach

MAX_PASSES = 5


def sanitize_text(value):
    """Strip all HTML tags from user text, including encoded or nested payloads."""
    if not isinstance(value, str):
        return value
    current = value
    for _ in range(MAX_PASSES):
        cleaned = html.unescape(
            bleach.clean(current, tags=[], attributes={}, strip=True)
        )
        if cleaned == current:
            break
        current = cleaned
    return current.strip()
