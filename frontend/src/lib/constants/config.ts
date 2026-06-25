/** Backend origin — no trailing slash */
const DEFAULT_API = "http://127.0.0.1:8000";

/**
 * Server-side fetches (RSC / SSR) use the internal URL when set so dev does not
 * loop Next → Caddy → Django on every request. Browser/client code keeps the
 * public URL (Caddy :8080 or production domain).
 */
function resolveApiBaseUrl(): string {
  if (typeof window !== "undefined") {
    return process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_API;
  }
  return (
    process.env.API_URL_INTERNAL ??
    process.env.NEXT_PUBLIC_API_URL ??
    DEFAULT_API
  );
}

export const API_BASE_URL = resolveApiBaseUrl();

/** Decode a slug route/query param (supports already-encoded Persian slugs). */
export function normalizeSlugParam(slug: string): string {
  try {
    return decodeURIComponent(slug);
  } catch {
    return slug;
  }
}

/** Encode a single path segment (supports Persian slugs) */
export function encodeSlug(slug: string): string {
  try {
    return encodeURIComponent(normalizeSlugParam(slug));
  } catch {
    return encodeURIComponent(slug);
  }
}
