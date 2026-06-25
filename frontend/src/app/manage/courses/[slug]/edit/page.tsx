import type { Metadata } from "next";
import { ManageCourseFormClient } from "@/components/manage/courses/ManageCourseFormClient";
import { fa } from "@/lib/i18n/fa";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { routes } from "@/lib/constants/routes";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return buildPageMetadata({
    title: fa.manage.editCourse,
    description: fa.manage.subtitle,
    path: routes.manageCourseEdit(slug),
    index: false,
  });
}

export default async function ManageEditCoursePage({ params }: Props) {
  const { slug } = await params;
  return <ManageCourseFormClient title={fa.manage.editCourse} mode="edit" slug={slug} />;
}
