import { API_BASE_URL } from "@/lib/constants/config";
import type { Paginated } from "@/types/api";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function flattenApiError(value: unknown): string[] {
  if (value == null) return [];
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(flattenApiError);
  if (typeof value === "object") {
    return Object.values(value as Record<string, unknown>).flatMap(flattenApiError);
  }
  return [String(value)];
}

export function parseApiErrorBody(body: unknown, fallback: string): string {
  if (!body || typeof body !== "object") return fallback;
  const record = body as Record<string, unknown>;
  if (typeof record.detail === "string" && record.detail) return record.detail;

  const messages = [
    ...flattenApiError(record.non_field_errors),
    ...flattenApiError(record),
  ].filter((message, index, list) => message && list.indexOf(message) === index);

  return messages[0] ?? fallback;
}

type FetchOptions = {
  revalidate?: number | false;
  cache?: RequestCache;
  method?: string;
  body?: string;
  token?: string | null;
  /** Internal — skip single retry on timeout */
  _noRetry?: boolean;
};

const isServer = typeof window === "undefined";
const isDev = process.env.NODE_ENV === "development";
const CLIENT_TIMEOUT_MS = isDev ? 15_000 : 25_000;
const SERVER_TIMEOUT_MS = isDev ? 10_000 : 60_000;

function getApiBaseUrl(): string {
  if (!isServer && isDev) {
    return window.location.origin;
  }
  return API_BASE_URL;
}

/** Django APPEND_SLASH requires trailing slashes on API paths (especially POST). */
function normalizeApiPath(path: string): string {
  const qIndex = path.indexOf("?");
  const pathname = qIndex === -1 ? path : path.slice(0, qIndex);
  const query = qIndex === -1 ? "" : path.slice(qIndex);
  if (!pathname.startsWith("/api/")) return path;
  const normalized = pathname.endsWith("/") ? pathname : `${pathname}/`;
  return `${normalized}${query}`;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function apiFetchOnce<T>(
  path: string,
  params: Record<string, string | number | boolean | undefined> | undefined,
  options: FetchOptions,
): Promise<T> {
  const url = new URL(normalizeApiPath(path), getApiBaseUrl());
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== "") {
        url.searchParams.set(key, String(value));
      }
    }
  }

  const headers: Record<string, string> = { Accept: "application/json" };
  if (options.body) headers["Content-Type"] = "application/json";
  if (options.token) headers.Authorization = `Token ${options.token}`;

  const init: RequestInit & { next?: { revalidate?: number | false } } = {
    method: options.method ?? "GET",
    headers,
  };

  if (options.body) init.body = options.body;

  if (options.cache) {
    init.cache = options.cache;
  } else if (options.revalidate === false) {
    init.cache = "no-store";
  } else if (!options.token) {
    init.next = {
      revalidate: isDev ? false : (options.revalidate ?? 120),
    };
  } else {
    init.cache = "no-store";
  }

  const controller = new AbortController();
  const timeoutMs = isServer ? SERVER_TIMEOUT_MS : CLIENT_TIMEOUT_MS;
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  init.signal = controller.signal;

  let res: Response;
  try {
    res = await fetch(url.toString(), init);
  } catch (err) {
    clearTimeout(timeoutId);
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new ApiError("مهلت اتصال به سرور تمام شد.", 408);
    }
    throw new ApiError("اتصال به سرور برقرار نشد.", 0);
  }
  clearTimeout(timeoutId);

  if (!res.ok) {
    const fallback = `API ${res.status}: ${path}`;
    let detail = fallback;
    try {
      const err = await res.json();
      detail = parseApiErrorBody(err, fallback);
    } catch {
      /* ignore */
    }
    if (res.status === 404 && path.startsWith("/api/")) {
      detail += " — آیا Django روی پورت 8000 در حال اجراست؟ NEXT_PUBLIC_API_URL را بررسی کنید.";
    }
    throw new ApiError(detail, res.status);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export async function apiFetch<T>(
  path: string,
  params?: Record<string, string | number | boolean | undefined>,
  options: FetchOptions = {},
): Promise<T> {
  const method = options.method ?? "GET";

  try {
    return await apiFetchOnce<T>(path, params, options);
  } catch (err) {
    const isTimeout = err instanceof ApiError && err.status === 408;
    const canRetry =
      isServer &&
      !options._noRetry &&
      method === "GET" &&
      !options.token &&
      isTimeout;

    if (canRetry) {
      await sleep(400);
      return apiFetchOnce<T>(path, params, { ...options, _noRetry: true });
    }
    throw err;
  }
}

export async function apiFetchAuth<T>(
  path: string,
  token: string,
  options: Omit<FetchOptions, "token"> = { revalidate: false },
): Promise<T> {
  return apiFetch<T>(path, undefined, { ...options, token, revalidate: false });
}

export async function apiFetchAuthFormData<T>(
  path: string,
  token: string,
  formData: FormData,
  method: "POST" | "PATCH" | "PUT" = "POST",
): Promise<T> {
  const url = new URL(normalizeApiPath(path), getApiBaseUrl());
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), CLIENT_TIMEOUT_MS);

  let res: Response;
  try {
    res = await fetch(url.toString(), {
      method,
      headers: {
        Accept: "application/json",
        Authorization: `Token ${token}`,
      },
      body: formData,
      cache: "no-store",
      signal: controller.signal,
    });
  } catch (err) {
    clearTimeout(timeoutId);
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new ApiError("مهلت اتصال به سرور تمام شد.", 408);
    }
    throw new ApiError("اتصال به سرور برقرار نشد.", 0);
  }
  clearTimeout(timeoutId);

  if (!res.ok) {
    const fallback = `API ${res.status}: ${path}`;
    let detail = fallback;
    try {
      const err = await res.json();
      detail = parseApiErrorBody(err, fallback);
    } catch {
      /* ignore */
    }
    if (res.status === 404 && path.startsWith("/api/")) {
      detail += " — آیا Django روی پورت 8000 در حال اجراست؟ NEXT_PUBLIC_API_URL را بررسی کنید.";
    }
    throw new ApiError(detail, res.status);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export async function fetchPaginated<T>(
  path: string,
  params?: Record<string, string | number | boolean | undefined>,
): Promise<T[]> {
  const data = await apiFetch<Paginated<T>>(path, params);
  return data.results ?? [];
}
