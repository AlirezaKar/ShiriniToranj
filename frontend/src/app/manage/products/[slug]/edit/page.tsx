import type { Metadata } from "next";
import { ManageProductFormClient } from "@/components/manage/product/ManageProductFormClient";
import { fa } from "@/lib/i18n/fa";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { routes } from "@/lib/constants/routes";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return buildPageMetadata({
    title: fa.manage.editProduct,
    description: fa.manage.subtitle,
    path: routes.manageProductEdit(slug),
    index: false,
  });
}

export default async function ManageEditProductPage({ params }: Props) {
  const { slug } = await params;
  return <ManageProductFormClient title={fa.manage.editProduct} mode="edit" slug={slug} />;
}
