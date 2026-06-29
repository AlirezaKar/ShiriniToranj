import Link from "next/link";
import { notFound } from "next/navigation";
import { CourseShareButton } from "@/components/courses/CourseShareButton";
import { CourseIntroPageClient } from "@/components/courses/intro/CourseIntroPageClient";
import { SuperuserInstanceActions } from "@/components/manage/SuperuserInstanceActions";
import { fa } from "@/lib/i18n/fa";
import { routes } from "@/lib/constants/routes";
import { getCourseBySlug } from "@/lib/api/server-cache";
import { ApiError } from "@/lib/api/client";
import { buildPageMetadata, truncateDescription } from "@/lib/seo/metadata";
import { JsonLd } from "@/lib/seo/JsonLd";
import { breadcrumbSchema, courseSchema } from "@/lib/seo/schemas";
import { normalizeCourseDetail } from "@/types/api";
import type { Metadata } from "next";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 120;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;

  try {
    const course = await getCourseBySlug(slug);
    return buildPageMetadata({
      title: course.title,
      description: truncateDescription(course.description.replace(/<[^>]+>/g, " ")),
      path: routes.course(slug),
      image: course.thumbnail,
    });
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      return buildPageMetadata({
        title: "دوره یافت نشد",
        description: "این دوره در شیرینی‌خانه موجود نیست.",
        path: routes.course(slug),
        index: false,
      });
    }
    throw err;
  }
}

export default async function CourseDetailPage({ params }: Props) {
  const { slug } = await params;

  let course;
  try {
    course = normalizeCourseDetail(await getCourseBySlug(slug));
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound();
    throw err;
  }

  return (
    <>
      <JsonLd
        data={[
          courseSchema(course),
          breadcrumbSchema([
            { name: "خانه", path: routes.home },
            { name: fa.nav.courses, path: routes.courses },
            { name: course.title, path: routes.course(slug) },
          ]),
        ]}
      />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <nav className="mb-6 text-sm text-muted-foreground">
          <Link href={routes.home} className="hover:text-primary">
            خانه
          </Link>
          {" / "}
          <Link href={routes.courses} className="hover:text-primary">
            {fa.nav.courses}
          </Link>
          {" / "}
          <span className="text-foreground">{course.title}</span>
        </nav>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <SuperuserInstanceActions entity="course" slug={slug} title={course.title} />
          <CourseShareButton />
        </div>

        <CourseIntroPageClient initialCourse={course} />
      </div>
    </>
  );
}
