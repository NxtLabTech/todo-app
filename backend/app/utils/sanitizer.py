from typing import Optional

import bleach


def sanitize_text(value: Optional[str]) -> Optional[str]:
    """Strip all HTML tags and leading/trailing whitespace from user text."""
    if value is None:
        return None
    cleaned = bleach.clean(value, tags=[], attributes={}, strip=True)
    return cleaned.strip()
