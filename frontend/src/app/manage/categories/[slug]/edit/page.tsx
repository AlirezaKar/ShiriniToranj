import type { Metadata } from "next";
import { ManageCategoryFormClient } from "@/components/manage/category/ManageCategoryFormClient";
import { fa } from "@/lib/i18n/fa";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { routes } from "@/lib/constants/routes";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return buildPageMetadata({
    title: fa.manage.editCategory,
    description: fa.manage.subtitle,
    path: routes.manageCategoryEdit(slug),
    index: false,
  });
}

export default async function ManageEditCategoryPage({ params }: Props) {
  const { slug } = await params;
  return <ManageCategoryFormClient title={fa.manage.editCategory} mode="edit" slug={slug} />;
}
