import type { Metadata } from "next";
import { ManageBlogFormClient } from "@/components/manage/blog/ManageBlogFormClient";
import { fa } from "@/lib/i18n/fa";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { routes } from "@/lib/constants/routes";

export const metadata: Metadata = buildPageMetadata({
  title: fa.manage.newBlog,
  description: fa.manage.newBlogDesc,
  path: routes.manageBlogNew,
  index: false,
});

export default function ManageNewBlogPage() {
  return <ManageBlogFormClient title={fa.manage.newBlog} mode="create" />;
}
