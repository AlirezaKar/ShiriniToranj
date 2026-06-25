import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import {
  authorizeRevalidateRequest,
  revalidateExpireNow,
} from "@/lib/api/revalidate";
import { BLOG_LIST_TAG, blogCacheTag } from "@/lib/cache/tags";
import { routes } from "@/lib/constants/routes";

export async function POST(request: Request) {
  if (!(await authorizeRevalidateRequest(request))) {
    return NextResponse.json({ detail: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as { slug?: string };
  const slug = typeof body.slug === "string" ? body.slug.trim() : "";

  if (slug) {
    revalidateTag(blogCacheTag(slug), revalidateExpireNow);
    revalidatePath(routes.blogPost(slug));
  }

  revalidateTag(BLOG_LIST_TAG, revalidateExpireNow);
  revalidatePath(routes.home);
  revalidatePath(routes.blog);

  return NextResponse.json({ revalidated: true, slug: slug || null });
}
