"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useCourseEnroll } from "@/lib/hooks/useCourseEnroll";
import { fa } from "@/lib/i18n/fa";
import { routes } from "@/lib/constants/routes";
import type { CourseDetail, CourseEpisode } from "@/types/api";

type Props = {
  course: CourseDetail;
  episode: CourseEpisode;
};

export function CourseWatchGate({ course, episode }: Props) {
  const { token } = useAuth();
  const router = useRouter();
  const { enroll, busy } = useCourseEnroll({ slug: course.slug });

  if (episode.can_watch) return null;

  return (
    <div className="relative aspect-video overflow-hidden rounded-xl border border-border bg-muted">
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-background/80 p-6 text-center backdrop-blur-sm">
        <LockIcon />
        <p className="max-w-sm text-sm text-muted-foreground">
          {!token ? fa.courses.loginToWatch : fa.courses.enrollToWatch}
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          {!token ? (
            <button
              type="button"
              onClick={() => router.push(`${routes.login}?next=${encodeURIComponent(routes.courseWatch(course.slug, episode.slug))}`)}
              className="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground"
            >
              {fa.nav.login}
            </button>
          ) : (
            <button
              type="button"
              onClick={enroll}
              disabled={busy}
              className="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-60"
            >
              {course.is_free ? fa.courses.dashboard.addToMyCourses : fa.courses.dashboard.buyCourse}
            </button>
          )}
          <Link
            href={routes.course(course.slug)}
            className="rounded-lg border border-border px-4 py-2 text-sm hover:bg-muted"
          >
            {fa.courses.about}
          </Link>
        </div>
      </div>
    </div>
  );
}

function LockIcon() {
  return (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-muted-foreground" aria-hidden>
      <rect x="3" y="11" width="18" height="11" rx="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}
