import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import {
  authorizeRevalidateRequest,
  revalidateExpireNow,
} from "@/lib/api/revalidate";
import { PRODUCT_LIST_TAG, productCacheTag } from "@/lib/cache/tags";
import { routes } from "@/lib/constants/routes";

export async function POST(request: Request) {
  if (!(await authorizeRevalidateRequest(request))) {
    return NextResponse.json({ detail: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as { slug?: string };
  const slug = typeof body.slug === "string" ? body.slug.trim() : "";

  if (slug) {
    revalidateTag(productCacheTag(slug), revalidateExpireNow);
    revalidatePath(routes.product(slug));
  }

  revalidateTag(PRODUCT_LIST_TAG, revalidateExpireNow);
  revalidatePath(routes.home);
  revalidatePath(routes.products);

  return NextResponse.json({ revalidated: true, slug: slug || null });
}
