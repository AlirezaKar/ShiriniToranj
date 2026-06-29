import { endpoints } from "@/lib/constants/endpoints";
import { apiFetch, apiFetchAuth, fetchPaginated } from "@/lib/api/client";
import type { CourseDetail, CourseFile, CourseListItem, CourseReview, Paginated } from "@/types/api";
import { normalizeCourseDetail } from "@/types/api";

export async function fetchCourses(page_size = 48, token?: string | null): Promise<CourseListItem[]> {
  if (token) {
    const data = await apiFetch<{ results?: CourseListItem[] } | CourseListItem[]>(
      endpoints.courses,
      { page_size },
      { token, revalidate: false },
    );
    if (Array.isArray(data)) return data;
    return data.results ?? [];
  }
  return fetchPaginated<CourseListItem>(endpoints.courses, { page_size });
}

export type MyCourseEnrollments = {
  slugs: string[];
  count: number;
};

export async function fetchMyCourseEnrollments(token: string): Promise<MyCourseEnrollments> {
  return apiFetchAuth<MyCourseEnrollments>(endpoints.meCourseEnrollments, token);
}

export async function fetchCourse(slug: string, token?: string | null): Promise<CourseDetail> {
  const { detailFetchOptions } = await import("@/lib/constants/endpoints");
  const course = token
    ? await apiFetchAuth<CourseDetail>(endpoints.course(slug), token, detailFetchOptions)
    : await apiFetch<CourseDetail>(endpoints.course(slug), undefined, detailFetchOptions);
  return normalizeCourseDetail(course);
}

type EnrollResponse = {
  enrolled: boolean;
  already_enrolled?: boolean;
  payment_url?: string | null;
  detail: string;
};

export async function fetchCourseFiles(
  token: string,
  slug: string,
  episodeSlug?: string,
): Promise<CourseFile[]> {
  const path = episodeSlug
    ? `${endpoints.courseFiles(slug)}?episode=${encodeURIComponent(episodeSlug)}`
    : endpoints.courseFiles(slug);
  return apiFetchAuth<CourseFile[]>(path, token, {
    revalidate: false,
  });
}

export async function enrollCourse(token: string, slug: string): Promise<EnrollResponse> {
  const frontend_origin =
    typeof window !== "undefined" ? window.location.origin : undefined;

  return apiFetchAuth<EnrollResponse>(endpoints.courseEnroll(slug), token, {
    method: "POST",
    body: JSON.stringify({ frontend_origin }),
    revalidate: false,
  });
}

type ReviewResponse = {
  review: CourseReview | null;
  pending_approval?: boolean;
  detail?: string;
};

export async function fetchCourseReviews(
  slug: string,
  page = 1,
): Promise<Paginated<CourseReview>> {
  return apiFetch<Paginated<CourseReview>>(endpoints.courseReview(slug), { page });
}

export async function fetchMyCourseReview(
  token: string,
  slug: string,
): Promise<CourseReview | null> {
  const data = await apiFetchAuth<ReviewResponse>(endpoints.courseMyReview(slug), token);
  return data.review;
}

export async function submitCourseReview(
  token: string,
  slug: string,
  payload: { rating: number; text: string },
): Promise<ReviewResponse> {
  return apiFetchAuth<ReviewResponse>(endpoints.courseReview(slug), token, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export type CourseReportPayload = {
  reason: string;
  message?: string;
  episode_slug?: string;
};

export async function reportCourse(
  token: string,
  slug: string,
  payload: CourseReportPayload,
): Promise<{ detail: string }> {
  return apiFetchAuth<{ detail: string }>(endpoints.courseReport(slug), token, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchLessonQuiz(
  token: string,
  courseSlug: string,
  lessonSlug: string,
): Promise<import("@/types/api").CourseQuiz> {
  return apiFetchAuth<import("@/types/api").CourseQuiz>(
    endpoints.lessonQuiz(courseSlug, lessonSlug),
    token,
  );
}

export async function submitLessonQuiz(
  token: string,
  courseSlug: string,
  lessonSlug: string,
  answers: { question_id: number; choice_id: number }[],
): Promise<{ score: number; passed: boolean; passing_score: number; detail: string }> {
  return apiFetchAuth(endpoints.lessonQuizSubmit(courseSlug, lessonSlug), token, {
    method: "POST",
    body: JSON.stringify({ answers }),
  });
}
