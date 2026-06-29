/** Backend origin — no trailing slash */
const DEFAULT_API = "http://127.0.0.1:8000";

function stripTrailingSlash(url: string): string {
  return url.replace(/\/$/, "");
}

/**
 * Server-side fetches (RSC / SSR) use the internal URL when set so dev does not
 * loop Next → Caddy → Django on every request. Browser/client code keeps the
 * public URL (Caddy :8080 or production domain).
 */
function resolveApiBaseUrl(): string {
  if (typeof window !== "undefined") {
    if (process.env.NODE_ENV === "development") {
      return window.location.origin;
    }
    const explicit = process.env.NEXT_PUBLIC_API_URL?.trim();
    if (explicit) return stripTrailingSlash(explicit);
    return DEFAULT_API;
  }
  const internal = process.env.API_URL_INTERNAL?.trim();
  if (internal) return stripTrailingSlash(internal);
  const explicit = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (explicit) return stripTrailingSlash(explicit);
  return DEFAULT_API;
}

export const API_BASE_URL = resolveApiBaseUrl();

/** Django admin login — external to the Next.js app */
export function getAdminUrl(): string {
  if (typeof window !== "undefined") {
    const explicit = process.env.NEXT_PUBLIC_API_URL?.trim();
    if (explicit) return `${stripTrailingSlash(explicit)}/admin/`;
    if (process.env.NODE_ENV === "development") return `${window.location.origin}/admin/`;
  }
  const base =
    process.env.API_URL_INTERNAL?.trim() ||
    process.env.NEXT_PUBLIC_API_URL?.trim() ||
    DEFAULT_API;
  return `${stripTrailingSlash(base)}/admin/`;
}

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
