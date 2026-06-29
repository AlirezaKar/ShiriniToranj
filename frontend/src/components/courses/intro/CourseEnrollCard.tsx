"use client";

import Link from "next/link";
import { useCourseEnroll } from "@/lib/hooks/useCourseEnroll";
import { getContinueEpisodeSlug } from "@/lib/courseProgress";
import { fa } from "@/lib/i18n/fa";
import { routes } from "@/lib/constants/routes";
import { formatPrice } from "@/lib/utils/formatPrice";
import { flattenCourseEpisodes, getDefaultWatchEpisodeSlug, type CourseDetail } from "@/types/api";

type Props = {
  course: CourseDetail;
  enrollmentLoading?: boolean;
  onEnrolled?: () => void | Promise<void>;
};

export function CourseEnrollCard({ course, enrollmentLoading, onEnrolled }: Props) {
  const { enroll, busy, error, notice } = useCourseEnroll({
    slug: course.slug,
    onEnrolled,
  });

  const checkingEnrollment = enrollmentLoading && !course.is_enrolled;

  const hours = Math.max(1, Math.round(course.total_duration_minutes / 60));
  const episodes = flattenCourseEpisodes(course);
  const previewEpisode = episodes.find((episode) => episode.is_preview && episode.can_watch);
  const continueSlug =
    getContinueEpisodeSlug(course.slug, getDefaultWatchEpisodeSlug(course)) ??
    getDefaultWatchEpisodeSlug(course);
  const watchHref = continueSlug ? routes.courseWatch(course.slug, continueSlug) : null;

  return (
    <div className="rounded-xl border border-border bg-muted/30 p-4 sm:p-5">
      <div className="text-center">
        <span
          className={`inline-block rounded-full px-4 py-1.5 text-sm font-medium text-primary-foreground ${
            course.is_free ? "bg-accent" : "bg-primary"
          }`}
        >
          {course.is_free ? fa.courses.free : course.price != null ? formatPrice(course.price) : ""}
        </span>
      </div>

      <div className="mt-5 space-y-2 text-sm">
        <p className="font-bold">{fa.courses.includes}</p>
        <ul className="space-y-1.5 text-muted-foreground">
          <li>• {fa.courses.includesEpisodes(course.episode_count)}</li>
          <li>• {fa.courses.includesHours(hours)}</li>
          <li>• {fa.courses.lifetimeAccess}</li>
        </ul>
      </div>

      <div className="mt-6 space-y-2">
        {course.is_enrolled && watchHref ? (
          <Link
            href={watchHref}
            className="touch-target block w-full rounded-lg bg-primary py-3 text-center text-sm font-medium text-primary-foreground hover:bg-primary-dark"
          >
            {fa.courses.continueLearning}
          </Link>
        ) : (
          <>
            <button
              type="button"
              onClick={enroll}
              disabled={busy || checkingEnrollment}
              className="touch-target w-full rounded-lg bg-primary py-3 text-sm font-medium text-primary-foreground hover:bg-primary-dark disabled:opacity-60"
            >
              {busy || checkingEnrollment
                ? fa.common.loading
                : course.is_free
                  ? fa.courses.dashboard.addToMyCourses
                  : fa.courses.dashboard.buyCourse}
            </button>
            {!course.is_enrolled && previewEpisode ? (
              <Link
                href={routes.courseWatch(course.slug, previewEpisode.slug)}
                className="block w-full rounded-lg border border-border py-3 text-center text-sm hover:bg-background"
              >
                {fa.courses.watchFree}
              </Link>
            ) : null}
          </>
        )}
      </div>

      {notice ? <p className="mt-3 text-center text-xs text-primary">{notice}</p> : null}
      {error ? <p className="mt-3 text-center text-xs text-destructive">{error}</p> : null}
    </div>
  );
}
