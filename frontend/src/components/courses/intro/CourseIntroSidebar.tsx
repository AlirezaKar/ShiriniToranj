"use client";

import Link from "next/link";
import { MediaImage } from "@/components/ui/MediaImage";
import { CourseEnrollCard } from "@/components/courses/intro/CourseEnrollCard";
import { CourseStatsBar } from "@/components/courses/intro/CourseIntroHero";
import { fa } from "@/lib/i18n/fa";
import { routes } from "@/lib/constants/routes";
import { courseDescriptionExcerpt, type CourseDetail } from "@/types/api";

type Props = {
  course: CourseDetail;
  enrollmentLoading?: boolean;
  onEnrolled?: () => void | Promise<void>;
};

export function CourseIntroSidebar({ course, enrollmentLoading, onEnrolled }: Props) {
  const excerpt = courseDescriptionExcerpt(course.description);

  return (
    <div className="space-y-5 lg:sticky lg:top-24">
      <div className="overflow-hidden rounded-xl border border-border bg-background shadow-sm">
        <div className="relative aspect-[4/3] bg-muted">
          {course.thumbnail ? (
            <MediaImage
              src={course.thumbnail}
              alt={course.title}
              fill
              className="object-cover"
              priority
              sizes="(max-width: 1024px) 100vw, 33vw"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-4xl opacity-30">▶</div>
          )}
        </div>
        <div className="p-5">
          <h1 className="text-xl font-bold leading-8 sm:text-2xl">{course.title}</h1>
          {course.instructor ? (
            <Link
              href={routes.instructor(course.instructor.username)}
              className="mt-2 inline-block text-sm text-primary hover:underline"
            >
              {fa.courses.instructor}: {course.instructor.display_name}
            </Link>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">
              {fa.courses.instructor}: {course.instructor_name}
            </p>
          )}
          <CourseStatsBar course={course} />
          {excerpt ? (
            <p className="mt-4 text-sm leading-7 text-muted-foreground">{excerpt}</p>
          ) : null}
        </div>
      </div>

      <CourseEnrollCard
        course={course}
        enrollmentLoading={enrollmentLoading}
        onEnrolled={onEnrolled}
      />
    </div>
  );
}
