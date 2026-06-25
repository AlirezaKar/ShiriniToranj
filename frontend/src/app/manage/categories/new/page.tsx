import type { Metadata } from "next";
import { ManageCategoryFormClient } from "@/components/manage/category/ManageCategoryFormClient";
import { fa } from "@/lib/i18n/fa";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { routes } from "@/lib/constants/routes";

export const metadata: Metadata = buildPageMetadata({
  title: fa.manage.newCategory,
  description: fa.manage.newCategoryDesc,
  path: routes.manageCategoryNew,
  index: false,
});

export default function ManageNewCategoryPage() {
  return <ManageCategoryFormClient title={fa.manage.newCategory} mode="create" />;
}
