import type { Metadata } from "next";
import { ManageTutorialFormClient } from "@/components/manage/tutorial/ManageTutorialFormClient";
import { fa } from "@/lib/i18n/fa";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { routes } from "@/lib/constants/routes";

export const metadata: Metadata = buildPageMetadata({
  title: fa.manage.newTutorial,
  description: fa.manage.newTutorialDesc,
  path: routes.manageTutorialNew,
  index: false,
});

export default function ManageNewTutorialPage() {
  return <ManageTutorialFormClient title={fa.manage.newTutorial} mode="create" />;
}
