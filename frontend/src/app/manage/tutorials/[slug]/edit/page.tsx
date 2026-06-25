import type { Metadata } from "next";
import { ManageTutorialFormClient } from "@/components/manage/tutorial/ManageTutorialFormClient";
import { fa } from "@/lib/i18n/fa";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { routes } from "@/lib/constants/routes";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return buildPageMetadata({
    title: fa.manage.editTutorial,
    description: fa.manage.subtitle,
    path: routes.manageTutorialEdit(slug),
    index: false,
  });
}

export default async function ManageEditTutorialPage({ params }: Props) {
  const { slug } = await params;
  return <ManageTutorialFormClient title={fa.manage.editTutorial} mode="edit" slug={slug} />;
}
