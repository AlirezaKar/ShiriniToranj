"use client";

import { useEffect, useState } from "react";
import { fa } from "@/lib/i18n/fa";
import { fetchCourseEnrollments, type CourseEnrollmentRow } from "@/lib/api/instructors";
import { formatPrice } from "@/lib/utils/formatPrice";

type Props = {
  token: string;
  courseSlug: string;
};

export function CourseEnrollmentsTable({ token, courseSlug }: Props) {
  const [rows, setRows] = useState<CourseEnrollmentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    void fetchCourseEnrollments(token, courseSlug)
      .then((data) => {
        if (!cancelled) setRows(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : fa.common.error);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [token, courseSlug]);

  if (loading) return <p className="text-sm text-muted-foreground">{fa.common.loading}</p>;
  if (error) return <p className="text-sm text-sale">{error}</p>;
  if (rows.length === 0) {
    return <p className="text-sm text-muted-foreground">{fa.instructor.noCourses}</p>;
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="min-w-full text-sm">
        <thead className="bg-muted/50">
          <tr>
            <th className="px-4 py-3 text-start font-medium">{fa.profile.username}</th>
            <th className="px-4 py-3 text-start font-medium">{fa.profile.fullName}</th>
            <th className="px-4 py-3 text-start font-medium">{fa.instructor.enrollments}</th>
            <th className="px-4 py-3 text-start font-medium">{fa.manage.forms.price}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((row) => (
            <tr key={row.user_id}>
              <td className="px-4 py-3" dir="ltr">
                {row.username}
              </td>
              <td className="px-4 py-3">{row.full_name || "—"}</td>
              <td className="px-4 py-3">{new Date(row.enrolled_at).toLocaleDateString("fa-IR")}</td>
              <td className="px-4 py-3">{row.price_paid > 0 ? formatPrice(row.price_paid) : fa.courses.free}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
