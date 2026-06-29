"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { AccountLayout } from "@/components/account/AccountLayout";
import { CourseEnrollmentsTable } from "@/components/instructor/CourseEnrollmentsTable";
import { fa } from "@/lib/i18n/fa";
import { routes } from "@/lib/constants/routes";
import { normalizeSlugParam } from "@/lib/constants/config";

type Tab = "enrollments" | "manage";

type Props = {
  slug: string;
};

export default function InstructorCourseDetailPageClient({ slug }: Props) {
  const courseSlug = normalizeSlugParam(slug);
  const { token } = useAuth();
  const [tab, setTab] = useState<Tab>("enrollments");

  if (!token) {
    return (
      <AccountLayout title={fa.instructor.myCourses} subtitle={fa.profile.loginRequired}>
        <p>{fa.profile.loginRequired}</p>
      </AccountLayout>
    );
  }

  return (
    <AccountLayout title={courseSlug} subtitle={fa.instructor.subtitle}>
      <div className="mb-6 flex flex-wrap gap-2">
        {(
          [
            { id: "enrollments" as const, label: fa.instructor.enrollments },
            { id: "manage" as const, label: fa.instructor.editContent },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`rounded-lg px-4 py-2 text-sm ${
              tab === item.id ? "bg-primary text-primary-foreground" : "border border-border hover:bg-muted"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "enrollments" ? <CourseEnrollmentsTable token={token} courseSlug={courseSlug} /> : null}
      {tab === "manage" ? (
        <div className="rounded-xl border border-border p-5">
          <p className="text-sm text-muted-foreground">{fa.instructor.editContent}</p>
          <Link
            href={routes.manageCourseEdit(courseSlug)}
            className="mt-4 inline-block rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground hover:bg-primary-dark"
          >
            {fa.instructor.editContent}
          </Link>
        </div>
      ) : null}

      <Link href={routes.profileInstructorCourses} className="mt-6 inline-block text-sm text-primary hover:underline">
        ← {fa.instructor.myCourses}
      </Link>
    </AccountLayout>
  );
}
