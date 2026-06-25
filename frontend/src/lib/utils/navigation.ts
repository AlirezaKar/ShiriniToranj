import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";

function normalizePath(path: string): string {
  const withoutQuery = path.split("?")[0] ?? path;
  return withoutQuery.endsWith("/") && withoutQuery.length > 1
    ? withoutQuery.slice(0, -1)
    : withoutQuery;
}

function pathsMatch(current: string, target: string): boolean {
  return normalizePath(current) === normalizePath(target);
}

/** Defer App Router navigation until after mount/HMR settles (avoids init race in dev). */
export function scheduleRouterReplace(router: AppRouterInstance, href: string): void {
  if (typeof window === "undefined") return;
  window.requestAnimationFrame(() => {
    router.replace(href);
  });
}

export function scheduleRouterPush(router: AppRouterInstance, href: string): void {
  if (typeof window === "undefined") return;
  window.requestAnimationFrame(() => {
    router.push(href);
  });
}

/**
 * Navigate at most once per destination — prevents replace/push loops when the
 * router identity changes between renders (common in Next.js dev).
 */
export function redirectOnce(
  router: AppRouterInstance,
  href: string,
  pathname: string,
  guard: { current: string | null },
): void {
  if (typeof window === "undefined") return;
  if (guard.current === href) return;
  if (pathsMatch(pathname, href)) return;

  guard.current = href;
  scheduleRouterReplace(router, href);
}

export function resetRedirectGuard(guard: { current: string | null }): void {
  guard.current = null;
}
