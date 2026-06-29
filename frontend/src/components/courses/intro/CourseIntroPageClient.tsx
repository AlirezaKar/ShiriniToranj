"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { fetchCourse, fetchMyCourseEnrollments } from "@/lib/api/courses";
import { CourseIntroSidebar } from "@/components/courses/intro/CourseIntroSidebar";
import { CourseIntroTabs } from "@/components/courses/intro/CourseIntroTabs";
import { normalizeCourseDetail, type CourseDetail } from "@/types/api";

type Props = {
  initialCourse: CourseDetail;
};

export function CourseIntroPageClient({ initialCourse }: Props) {
  const { token, loading: authLoading } = useAuth();
  const [course, setCourse] = useState(() => normalizeCourseDetail(initialCourse));
  const [enrollmentLoading, setEnrollmentLoading] = useState(false);

  const refetchCourse = useCallback(async () => {
    if (!token) return;

    setEnrollmentLoading(true);
    try {
      let data: CourseDetail;
      try {
        data = await fetchCourse(initialCourse.slug, token);
      } catch {
        data = await fetchCourse(initialCourse.slug, token);
      }
      setCourse(normalizeCourseDetail(data));
    } catch {
      try {
        const { slugs } = await fetchMyCourseEnrollments(token);
        if (slugs.includes(initialCourse.slug)) {
          setCourse((prev) => ({ ...prev, is_enrolled: true }));
        }
      } catch {
        /* keep previous enrollment state on failure */
      }
    } finally {
      setEnrollmentLoading(false);
    }
  }, [token, initialCourse.slug]);

  useEffect(() => {
    if (authLoading) return;

    if (!token) {
      setCourse((prev) => ({ ...prev, is_enrolled: false }));
      return;
    }

    let cancelled = false;
    setEnrollmentLoading(true);

    (async () => {
      try {
        let data: CourseDetail;
        try {
          data = await fetchCourse(initialCourse.slug, token);
        } catch {
          data = await fetchCourse(initialCourse.slug, token);
        }
        if (!cancelled) setCourse(normalizeCourseDetail(data));
      } catch {
        if (cancelled) return;
        try {
          const { slugs } = await fetchMyCourseEnrollments(token);
          if (slugs.includes(initialCourse.slug)) {
            setCourse((prev) => ({ ...prev, is_enrolled: true }));
          }
        } catch {
          /* keep SSR state; do not force is_enrolled false */
        }
      } finally {
        if (!cancelled) setEnrollmentLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [token, authLoading, initialCourse.slug]);

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
      <div className="min-w-0 lg:order-1 lg:col-span-8">
        <CourseIntroTabs course={course} />
      </div>
      <aside className="lg:order-2 lg:col-span-4">
        <CourseIntroSidebar
          course={course}
          enrollmentLoading={enrollmentLoading}
          onEnrolled={refetchCourse}
        />
      </aside>
    </div>
  );
}
