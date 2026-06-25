export const PRODUCT_LIST_TAG = "products";
export const BLOG_LIST_TAG = "blog-list";
export const CATEGORIES_TAG = "categories";

export function productCacheTag(slug: string): string {
  return `product:${slug}`;
}

export function blogCacheTag(slug: string): string {
  return `blog:${slug}`;
}

export function courseCacheTag(slug: string): string {
  return `course:${slug}`;
}

export function tutorialCacheTag(slug: string): string {
  return `tutorial:${slug}`;
}
