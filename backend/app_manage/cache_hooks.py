from config.cache_utils import (
    invalidate_blog_list_cache,
    invalidate_categories_cache,
    invalidate_product_detail_cache,
    invalidate_product_list_cache,
)
from config.revalidate_webhook import revalidate_blog, revalidate_categories, revalidate_product


def on_category_changed() -> None:
    invalidate_categories_cache()
    revalidate_categories()


def on_product_changed(slug: str) -> None:
    invalidate_product_list_cache()
    invalidate_product_detail_cache(slug)
    revalidate_product(slug)


def on_blog_changed(slug: str) -> None:
    invalidate_blog_list_cache()
    revalidate_blog(slug)
