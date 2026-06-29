import { cache } from "react";
import { unstable_cache } from "next/cache";
import { fetchBlogPost, fetchBlogPosts } from "@/lib/api/blog";
import { fetchCourse } from "@/lib/api/courses";
import { fetchCategories, fetchProduct, fetchProducts, fetchRelatedProducts } from "@/lib/api/products";
import { fetchTutorial } from "@/lib/api/tutorials";
import type { BlogPostListItem, ProductListItem } from "@/types/api";
import {
  BLOG_LIST_TAG,
  CATEGORIES_TAG,
  PRODUCT_LIST_TAG,
  blogCacheTag,
  courseCacheTag,
  productCacheTag,
  tutorialCacheTag,
} from "@/lib/cache/tags";

const DETAIL_REVALIDATE = 120;
const LIST_REVALIDATE = 120;
const isDev = process.env.NODE_ENV === "development";
const DEV_CACHE_MS = 30_000;

type DevCacheEntry = { data: unknown; expires: number };
const devCache = new Map<string, DevCacheEntry>();

function devCached<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const hit = devCache.get(key);
  if (hit && hit.expires > Date.now()) {
    return Promise.resolve(hit.data as T);
  }
  return fn().then((data) => {
    devCache.set(key, { data, expires: Date.now() + DEV_CACHE_MS });
    return data;
  });
}

function withPersistentCache<T>(
  devKey: string,
  cacheKeys: string[],
  tags: string[],
  revalidate: number,
  fn: () => Promise<T>,
): Promise<T> {
  if (isDev) {
    return devCached(devKey, fn);
  }
  return unstable_cache(fn, cacheKeys, { revalidate, tags })();
}

function cachedBySlug<T>(
  namespace: string,
  tagFn: (slug: string) => string,
  fetcher: (slug: string) => Promise<T>,
  slug: string,
): Promise<T> {
  return withPersistentCache(
    `${namespace}:v3:${slug}`,
    [namespace, slug],
    [tagFn(slug)],
    DETAIL_REVALIDATE,
    () => fetcher(slug),
  );
}

/** Dedupe within a render + cache across metadata/page requests. */
export const getProductBySlug = cache((slug: string) =>
  cachedBySlug("product-detail", productCacheTag, fetchProduct, slug),
);

export const getRelatedProducts = cache((slug: string) =>
  withPersistentCache(
    `product-related:${slug}`,
    ["product-related", slug],
    [productCacheTag(slug), PRODUCT_LIST_TAG],
    DETAIL_REVALIDATE,
    () => fetchRelatedProducts(slug),
  ),
);

export const getBlogPostBySlug = cache((slug: string) =>
  cachedBySlug("blog-post", blogCacheTag, fetchBlogPost, slug),
);

export const getCourseBySlug = cache((slug: string) =>
  cachedBySlug("course-detail", courseCacheTag, (s) => fetchCourse(s), slug),
);

export const getTutorialBySlug = cache((slug: string) =>
  cachedBySlug("tutorial-detail", tutorialCacheTag, fetchTutorial, slug),
);

/** Layout runs on every page — long cache. */
export async function getCategories() {
  return withPersistentCache(
    "store-categories",
    ["store-categories"],
    [CATEGORIES_TAG],
    300,
    fetchCategories,
  );
}

export const getProductsList = cache((params?: {
  page_size?: number;
  category?: string;
  on_sale?: boolean;
}) => {
  const cacheKey = `products-list:${params?.page_size ?? 24}:${params?.category ?? ""}:${params?.on_sale ? "sale" : ""}`;
  return withPersistentCache(
    cacheKey,
    [
      "products-list",
      String(params?.page_size ?? 24),
      params?.category ?? "",
      params?.on_sale ? "sale" : "",
    ],
    [PRODUCT_LIST_TAG],
    LIST_REVALIDATE,
    () => fetchProducts(params),
  );
});

export const getBlogPostList = cache((pageSize: number) =>
  withPersistentCache(
    `blog-list:${pageSize}`,
    ["blog-list", String(pageSize)],
    [BLOG_LIST_TAG],
    LIST_REVALIDATE,
    () => fetchBlogPosts(pageSize),
  ),
);

export type HomeFeed = {
  products: ProductListItem[];
  saleProducts: ProductListItem[];
  blogPosts: BlogPostListItem[];
};

export async function getHomeFeed(): Promise<HomeFeed> {
  return withPersistentCache(
    "home-feed",
    ["home-feed"],
    [PRODUCT_LIST_TAG, BLOG_LIST_TAG],
    LIST_REVALIDATE,
    async () => {
      const [products, saleProducts, blogPosts] = await Promise.all([
        fetchProducts({ page_size: 8 }),
        fetchProducts({ page_size: 3, on_sale: true }),
        fetchBlogPosts(4),
      ]);
      return { products, saleProducts, blogPosts };
    },
  );
}

export const getBlogPostsForRelated = cache((pageSize: number, excludeSlug?: string) =>
  getBlogPostList(pageSize).then((posts) =>
    excludeSlug ? posts.filter((p) => p.slug !== excludeSlug).slice(0, 3) : posts,
  ),
);
