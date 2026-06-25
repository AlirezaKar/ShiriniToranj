import type { Metadata } from "next";
import { ManageCourseFormClient } from "@/components/manage/courses/ManageCourseFormClient";
import { fa } from "@/lib/i18n/fa";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { routes } from "@/lib/constants/routes";

export const metadata: Metadata = buildPageMetadata({
  title: fa.manage.newCourse,
  description: fa.manage.newCourseDesc,
  path: routes.manageCourseNew,
  index: false,
});

export default function ManageNewCoursePage() {
  return <ManageCourseFormClient title={fa.manage.newCourse} mode="create" />;
}
