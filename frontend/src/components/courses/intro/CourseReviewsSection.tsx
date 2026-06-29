"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { fetchMyCourseReview, submitCourseReview } from "@/lib/api/courses";
import { StarRating } from "@/components/courses/StarRating";
import { fa } from "@/lib/i18n/fa";
import { routes } from "@/lib/constants/routes";
import type { CourseDetail, CourseReview } from "@/types/api";

type Props = {
  course: CourseDetail;
};

export function CourseReviewsSection({ course }: Props) {
  const { token } = useAuth();
  const router = useRouter();
  const [myReview, setMyReview] = useState<CourseReview | null>(null);
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const reviews = course.reviews ?? [];

  useEffect(() => {
    if (!token) return;
    fetchMyCourseReview(token, course.slug)
      .then(setMyReview)
      .catch(() => setMyReview(null));
  }, [token, course.slug]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token) {
      router.push(routes.login);
      return;
    }
    if (!course.is_enrolled || myReview) return;
    setBusy(true);
    setError("");
    try {
      const result = await submitCourseReview(token, course.slug, { rating, text });
      if (result.review) setMyReview(result.review);
      setNotice(result.detail ?? fa.courses.dashboard.reviewSubmitted);
    } catch (err) {
      setError(err instanceof Error ? err.message : fa.common.error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-6">
      {course.average_rating != null && course.review_count > 0 && (
        <div className="flex items-center gap-3">
          <span className="text-3xl font-bold">{course.average_rating.toFixed(1)}</span>
          <div>
            <StarRating rating={course.average_rating} />
            <p className="mt-1 text-sm text-muted-foreground">
              {fa.courses.ratingOf(course.average_rating, course.review_count)}
            </p>
          </div>
        </div>
      )}

      {reviews.length === 0 && <p className="text-sm text-muted-foreground">{fa.courses.noReviewsYet}</p>}

      <ul className="space-y-4">
        {reviews.map((review) => (
          <li key={review.id} className="rounded-xl border border-border p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium">{review.user_name}</span>
              <StarRating rating={review.rating} size="sm" />
            </div>
            <p className="mt-2 text-sm leading-7 text-muted-foreground">{review.text}</p>
          </li>
        ))}
      </ul>

      {course.is_enrolled && !myReview && token && (
        <form onSubmit={handleSubmit} className="rounded-xl border border-border bg-muted/20 p-4">
          <h3 className="font-bold">{fa.courses.submitReview}</h3>
          <div className="mt-3 flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setRating(n)}
                className={`text-xl ${n <= rating ? "text-amber-500" : "text-muted-foreground"}`}
                aria-label={`${n} ستاره`}
              >
                ★
              </button>
            ))}
          </div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            required
            minLength={3}
            rows={3}
            className="mt-3 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
            placeholder={fa.courses.dashboard.reviewTitle}
          />
          {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
          {notice && <p className="mt-2 text-sm text-primary">{notice}</p>}
          <button
            type="submit"
            disabled={busy}
            className="mt-3 rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-60"
          >
            {fa.courses.submitReview}
          </button>
        </form>
      )}

      {myReview && (
        <p className="text-sm text-muted-foreground">
          {myReview.is_approved ? fa.courses.dashboard.reviewDone : fa.courses.reviewPending}
        </p>
      )}
    </section>
  );
}
