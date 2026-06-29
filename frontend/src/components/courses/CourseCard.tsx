import Link from "next/link";
import { MediaImage } from "@/components/ui/MediaImage";
import { fa } from "@/lib/i18n/fa";
import { routes } from "@/lib/constants/routes";
import { formatPrice } from "@/lib/utils/formatPrice";
import type { CourseListItem } from "@/types/api";

type Props = {
  course: CourseListItem;
  className?: string;
  showCta?: boolean;
};

export function CourseCard({ course, className = "", showCta = false }: Props) {
  const hours = Math.max(1, Math.round(course.total_duration_minutes / 60));
  const instructorLabel = course.instructor?.display_name ?? course.instructor_name;
  const lessonCount = course.lesson_count ?? 0;

  return (
    <article
      className={`flex flex-col overflow-hidden rounded-xl border border-border bg-background shadow-sm transition hover:shadow-lg hover:ring-1 hover:ring-border ${className}`}
    >
      <Link href={routes.course(course.slug)} className="block flex-1">
        <div className="relative aspect-video bg-muted">
          {course.thumbnail ? (
            <MediaImage
              src={course.thumbnail}
              alt={course.title}
              fill
              className="object-cover"
              sizes="(max-width:768px) 100vw, 33vw"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-4xl opacity-30">▶</div>
          )}
          <span
            className={`absolute start-3 top-3 rounded px-2 py-0.5 text-xs text-white ${
              course.is_free ? "bg-accent" : "bg-primary"
            }`}
          >
            {course.is_free ? fa.courses.free : course.price != null ? formatPrice(course.price) : ""}
          </span>
        </div>
        <div className="p-4 sm:p-5">
          <h3 className="line-clamp-2 text-base font-bold leading-7 sm:text-lg">{course.title}</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            {fa.courses.instructor}: {instructorLabel}
          </p>
          <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted-foreground">
            <span className="rounded-full bg-muted px-2 py-0.5">{course.level_label}</span>
            {lessonCount > 0 ? (
              <span>
                {lessonCount} {fa.courses.lessons}
              </span>
            ) : null}
            <span>
              {course.episode_count} {fa.courses.episodes}
            </span>
            <span>
              ~{hours} {fa.courses.hours}
            </span>
            {course.enrollment_count > 0 ? (
              <span>{fa.courses.studentsCount(course.enrollment_count)}</span>
            ) : null}
          </div>
        </div>
      </Link>
      {showCta ? (
        <div className="border-t border-border p-4 pt-0">
          <Link
            href={routes.course(course.slug)}
            className={`block rounded-lg py-2.5 text-center text-sm font-semibold transition ${
              course.is_free
                ? "bg-accent text-accent-foreground hover:bg-accent/90"
                : "bg-primary text-primary-foreground hover:bg-primary-dark"
            }`}
          >
            {course.is_free ? fa.courses.watchFree : fa.courses.buyNow}
          </Link>
        </div>
      ) : null}
    </article>
  );
}
