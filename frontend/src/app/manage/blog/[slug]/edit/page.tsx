import type { Metadata } from "next";
import { ManageBlogFormClient } from "@/components/manage/blog/ManageBlogFormClient";
import { fa } from "@/lib/i18n/fa";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { routes } from "@/lib/constants/routes";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return buildPageMetadata({
    title: fa.manage.editBlog,
    description: fa.manage.subtitle,
    path: routes.manageBlogEdit(slug),
    index: false,
  });
}

export default async function ManageEditBlogPage({ params }: Props) {
  const { slug } = await params;
  return <ManageBlogFormClient title={fa.manage.editBlog} mode="edit" slug={slug} />;
}
