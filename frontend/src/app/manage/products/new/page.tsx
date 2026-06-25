import type { Metadata } from "next";
import { ManageProductFormClient } from "@/components/manage/product/ManageProductFormClient";
import { fa } from "@/lib/i18n/fa";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { routes } from "@/lib/constants/routes";

export const metadata: Metadata = buildPageMetadata({
  title: fa.manage.newProduct,
  description: fa.manage.newProductDesc,
  path: routes.manageProductNew,
  index: false,
});

export default function ManageNewProductPage() {
  return <ManageProductFormClient title={fa.manage.newProduct} mode="create" />;
}
