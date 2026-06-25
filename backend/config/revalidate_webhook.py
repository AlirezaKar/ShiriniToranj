"""Notify the Next.js app to invalidate ISR/cache tags after manage writes."""

from __future__ import annotations

import logging
import os

import requests
from django.conf import settings

logger = logging.getLogger(__name__)


def _frontend_revalidate_url(path: str) -> str | None:
    base = getattr(settings, "FRONTEND_URL", "").rstrip("/")
    secret = os.environ.get("REVALIDATE_SECRET", "")
    if not base or not secret:
        return None
    return f"{base}{path}"


def trigger_next_revalidate(path: str, payload: dict) -> None:
    """Best-effort POST to a Next.js revalidate route; failures are logged only."""
    url = _frontend_revalidate_url(path)
    secret = os.environ.get("REVALIDATE_SECRET", "")
    if not url or not secret:
        return
    try:
        requests.post(
            url,
            json=payload,
            headers={"Authorization": f"Bearer {secret}"},
            timeout=5,
        )
    except requests.RequestException as exc:
        logger.warning("Next.js revalidate webhook failed: %s", exc)


def revalidate_product(slug: str) -> None:
    trigger_next_revalidate("/api/revalidate/product", {"slug": slug})


def revalidate_blog(slug: str) -> None:
    trigger_next_revalidate("/api/revalidate/blog", {"slug": slug})


def revalidate_categories() -> None:
    trigger_next_revalidate("/api/revalidate/category", {})
