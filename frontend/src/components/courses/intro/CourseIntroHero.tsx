import { StarRating } from "@/components/courses/StarRating";
import { fa } from "@/lib/i18n/fa";
import type { CourseDetail } from "@/types/api";

type Props = {
  course: CourseDetail;
};

export function CourseStatsBar({ course }: Props) {
  const hours = Math.max(1, Math.round(course.total_duration_minutes / 60));

  return (
    <div className="mt-4 flex flex-wrap items-center gap-2 text-xs sm:text-sm">
      {course.average_rating != null && course.review_count > 0 && (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-2.5 py-1 text-amber-700 dark:text-amber-400">
          <StarRating rating={course.average_rating} size="sm" />
          <span>{fa.courses.ratingOf(course.average_rating, course.review_count)}</span>
        </span>
      )}
      {course.enrollment_count > 0 && (
        <span className="rounded-full bg-muted px-2.5 py-1">
          {fa.courses.studentsCount(course.enrollment_count)}
        </span>
      )}
      <span className="rounded-full bg-muted px-2.5 py-1">
        {course.episode_count} {fa.courses.episodes}
      </span>
      <span className="rounded-full bg-muted px-2.5 py-1">
        ~{hours} {fa.courses.hours}
      </span>
      <span className="rounded-full bg-muted px-2.5 py-1">{course.level_label}</span>
    </div>
  );
}
