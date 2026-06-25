import { API_BASE_URL } from "@/lib/constants/config";

async function isSuperuser(token: string): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/auth/me/`, {
      headers: { Authorization: `Token ${token}` },
      cache: "no-store",
    });
    if (!res.ok) return false;
    const me = (await res.json()) as { is_superuser?: boolean };
    return Boolean(me.is_superuser);
  } catch {
    return false;
  }
}

export async function authorizeRevalidateRequest(request: Request): Promise<boolean> {
  const secret = process.env.REVALIDATE_SECRET?.trim();
  const auth = request.headers.get("authorization") ?? "";

  if (secret && auth === `Bearer ${secret}`) {
    return true;
  }

  const token = auth.startsWith("Token ") ? auth.slice(6) : "";
  if (token && (await isSuperuser(token))) {
    return true;
  }

  return false;
}

export const revalidateExpireNow = { expire: 0 } as const;

export async function revalidateProductCaches(token: string, slug: string): Promise<void> {
  try {
    await fetch("/api/revalidate/product", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Token ${token}`,
      },
      body: JSON.stringify({ slug }),
    });
  } catch {
    /* Storefront cache may stay stale until ISR TTL; save still succeeded */
  }
}

export async function revalidateBlogCaches(token: string, slug: string): Promise<void> {
  try {
    await fetch("/api/revalidate/blog", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Token ${token}`,
      },
      body: JSON.stringify({ slug }),
    });
  } catch {
    /* Best effort */
  }
}

export async function revalidateCategoryCaches(token: string): Promise<void> {
  try {
    await fetch("/api/revalidate/category", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Token ${token}`,
      },
      body: JSON.stringify({}),
    });
  } catch {
    /* Best effort */
  }
}
