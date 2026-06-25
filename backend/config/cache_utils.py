"""Redis-backed API response caching for hot read endpoints."""

from __future__ import annotations

import hashlib
import json
from typing import Any

from django.conf import settings
from django.core.cache import cache

CATEGORIES_TTL = 300
PRODUCT_LIST_TTL = 120
BLOG_LIST_TTL = 120


def api_response_cache_enabled() -> bool:
    """Skip response caching in DEBUG — faster iteration during local dev."""
    return not settings.DEBUG


def categories_cache_key() -> str:
    return "categories:v1"


def product_list_cache_key(query_params: dict[str, str]) -> str:
    normalized = json.dumps(sorted(query_params.items()), sort_keys=True)
    digest = hashlib.md5(normalized.encode(), usedforsecurity=False).hexdigest()[:16]
    return f"products:list:{digest}"


def blog_list_cache_key(query_params: dict[str, str]) -> str:
    normalized = json.dumps(sorted(query_params.items()), sort_keys=True)
    digest = hashlib.md5(normalized.encode(), usedforsecurity=False).hexdigest()[:16]
    return f"blog:list:{digest}"


def _list_query_params(request) -> dict[str, str]:
    return {key: value for key, value in request.query_params.items()}


def get_cached_list_response(request, key: str) -> Any | None:
    return cache.get(key)


def set_cached_list_response(key: str, data: Any, ttl: int) -> None:
    cache.set(key, data, ttl)


def invalidate_categories_cache() -> None:
    cache.delete(categories_cache_key())


def invalidate_product_list_cache() -> None:
    try:
        cache.delete_pattern("products:list:*")
    except AttributeError:
        pass


def invalidate_blog_list_cache() -> None:
    try:
        cache.delete_pattern("blog:list:*")
    except AttributeError:
        pass


def invalidate_product_detail_cache(slug: str) -> None:
    cache.delete(f"products:detail:{slug}")

