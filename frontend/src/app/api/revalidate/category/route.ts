import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import {
  authorizeRevalidateRequest,
  revalidateExpireNow,
} from "@/lib/api/revalidate";
import { CATEGORIES_TAG, PRODUCT_LIST_TAG } from "@/lib/cache/tags";
import { routes } from "@/lib/constants/routes";

export async function POST(request: Request) {
  if (!(await authorizeRevalidateRequest(request))) {
    return NextResponse.json({ detail: "Unauthorized" }, { status: 401 });
  }

  revalidateTag(CATEGORIES_TAG, revalidateExpireNow);
  revalidateTag(PRODUCT_LIST_TAG, revalidateExpireNow);
  revalidatePath(routes.home);
  revalidatePath(routes.products);

  return NextResponse.json({ revalidated: true });
}
