import { apiFetch, apiFetchAuth, apiFetchAuthFormData } from "@/lib/api/client";
import { endpoints } from "@/lib/constants/endpoints";
import type { CourseListItem, InstructorProfile, SocialLink } from "@/types/api";

export async function fetchInstructor(username: string): Promise<InstructorProfile> {
  return apiFetch<InstructorProfile>(endpoints.instructor(username));
}

export async function fetchInstructorProfile(token: string): Promise<InstructorProfile> {
  return apiFetchAuth<InstructorProfile>(endpoints.instructorProfile, token);
}

export type InstructorProfileUpdate = {
  first_name?: string;
  last_name?: string;
  biography?: string;
  social_links?: SocialLink[];
};

export async function updateInstructorProfile(
  token: string,
  data: InstructorProfileUpdate,
): Promise<InstructorProfile> {
  return apiFetchAuth<InstructorProfile>(endpoints.instructorProfile, token, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export async function updateInstructorProfileImages(
  token: string,
  formData: FormData,
): Promise<InstructorProfile> {
  return apiFetchAuthFormData<InstructorProfile>(
    endpoints.instructorProfile,
    token,
    formData,
    "PATCH",
  );
}

export async function fetchInstructorUserOptions(token: string): Promise<
  { id: number; username: string; display_name: string }[]
> {
  const data = await apiFetchAuth<{ users: { id: number; username: string; display_name: string }[] }>(
    endpoints.instructorUsers,
    token,
  );
  return data.users;
}

export type CourseEnrollmentRow = {
  user_id: number;
  username: string;
  full_name: string;
  enrolled_at: string;
  price_paid: number;
};

export async function fetchCourseEnrollments(
  token: string,
  courseSlug: string,
): Promise<CourseEnrollmentRow[]> {
  const data = await apiFetchAuth<{ enrollments: CourseEnrollmentRow[] }>(
    endpoints.manageCourseEnrollments(courseSlug),
    token,
  );
  return data.enrollments;
}

export async function fetchInstructorCourses(username: string): Promise<CourseListItem[]> {
  return apiFetch<CourseListItem[]>(endpoints.instructorCourses(username));
}
