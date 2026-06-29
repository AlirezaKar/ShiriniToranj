"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { AccountLayout } from "@/components/account/AccountLayout";
import { fa } from "@/lib/i18n/fa";
import { routes } from "@/lib/constants/routes";
import { fetchManageCourses } from "@/lib/api/manage";
import type { ManageCourse } from "@/types/manage";

export default function InstructorCoursesPageClient() {
  const { token, user, loading } = useAuth();
  const [courses, setCourses] = useState<ManageCourse[]>([]);
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    if (!token || !user?.is_superuser) {
      setBusy(false);
      return;
    }
    void fetchManageCourses(token)
      .then(setCourses)
      .catch(() => setCourses([]))
      .finally(() => setBusy(false));
  }, [token, user?.is_superuser]);

  if (loading || busy) {
    return (
      <AccountLayout title={fa.instructor.myCourses} subtitle={fa.instructor.subtitle}>
        <p className="text-muted-foreground">{fa.common.loading}</p>
      </AccountLayout>
    );
  }

  if (!user?.is_superuser) {
    return (
      <AccountLayout title={fa.instructor.myCourses} subtitle={fa.instructor.subtitle}>
        <p>{fa.manage.accessDenied}</p>
      </AccountLayout>
    );
  }

  const myCourses = courses.filter((course) => course.instructor_id === user.id);

  return (
    <AccountLayout title={fa.instructor.myCourses} subtitle={fa.instructor.subtitle}>
      <div className="mb-4 flex flex-wrap gap-3">
        <Link
          href={routes.profileInstructor}
          className="text-sm text-primary hover:underline"
        >
          {fa.instructor.editProfile}
        </Link>
        <Link
          href={routes.manageCourseNew}
          className="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground hover:bg-primary-dark"
        >
          {fa.manage.newCourse}
        </Link>
      </div>

      {myCourses.length === 0 ? (
        <p className="text-muted-foreground">{fa.instructor.noCourses}</p>
      ) : (
        <ul className="divide-y divide-border rounded-xl border border-border">
          {myCourses.map((course) => (
            <li key={course.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <p className="font-medium">{course.title}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {course.lessons.length} {fa.courses.lessons} ·{" "}
                  {course.lessons.reduce((n, l) => n + l.episodes.length, 0)} {fa.courses.episodes}
                  {course.is_published ? "" : " · پیش‌نویس"}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  href={routes.profileInstructorCourse(course.slug)}
                  className="rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-muted"
                >
                  {fa.instructor.enrollments}
                </Link>
                <Link
                  href={routes.manageCourseEdit(course.slug)}
                  className="rounded-lg bg-primary px-3 py-1.5 text-sm text-primary-foreground hover:bg-primary-dark"
                >
                  {fa.instructor.editContent}
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </AccountLayout>
  );
}
