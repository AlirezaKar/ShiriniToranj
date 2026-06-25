import type { Metadata } from "next";
import { ManageHubClient } from "@/components/manage/ManageHubClient";
import { fa } from "@/lib/i18n/fa";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { routes } from "@/lib/constants/routes";

export const metadata: Metadata = buildPageMetadata({
  title: fa.manage.title,
  description: fa.manage.subtitle,
  path: routes.manage,
  index: false,
});

export default function ManagePage() {
  return <ManageHubClient />;
}
