import { apiFetchAuth, apiFetchAuthFormData } from "@/lib/api/client";
import { endpoints } from "@/lib/constants/endpoints";
import type {
  ManageBlogPost,
  ManageCategory,
  ManageCourse,
  ManageCourseEpisode,
  ManageCourseLesson,
  ManageCourseQuiz,
  ManageProduct,
  ManageTutorial,
  UploadResult,
} from "@/types/manage";
import type { ManageProductImage } from "@/types/manage";
import type { ProductWeightOption } from "@/types/api";

// ——— Uploads ———

export async function uploadManageImage(token: string, file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);
  const result = await apiFetchAuthFormData<UploadResult>(endpoints.manageUploadImage, token, formData);
  return result.url;
}

export async function uploadManageVideo(token: string, file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);
  const result = await apiFetchAuthFormData<UploadResult>(endpoints.manageUploadVideo, token, formData);
  return result.url;
}

// ——— Categories ———

export async function fetchManageCategories(token: string): Promise<ManageCategory[]> {
  return apiFetchAuth<ManageCategory[]>(endpoints.manageCategories, token);
}

export async function fetchManageCategory(token: string, slug: string): Promise<ManageCategory> {
  return apiFetchAuth<ManageCategory>(endpoints.manageCategory(slug), token);
}

export async function createManageCategory(
  token: string,
  data: FormData | Record<string, unknown>,
): Promise<ManageCategory> {
  if (data instanceof FormData) {
    return apiFetchAuthFormData<ManageCategory>(endpoints.manageCategories, token, data);
  }
  return apiFetchAuth<ManageCategory>(endpoints.manageCategories, token, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateManageCategory(
  token: string,
  slug: string,
  data: FormData | Record<string, unknown>,
): Promise<ManageCategory> {
  if (data instanceof FormData) {
    return apiFetchAuthFormData<ManageCategory>(endpoints.manageCategory(slug), token, data, "PATCH");
  }
  return apiFetchAuth<ManageCategory>(endpoints.manageCategory(slug), token, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export async function deleteManageCategory(token: string, slug: string): Promise<void> {
  await apiFetchAuth<void>(endpoints.manageCategory(slug), token, { method: "DELETE" });
}

// ——— Products ———

export async function fetchManageProduct(token: string, slug: string): Promise<ManageProduct> {
  return apiFetchAuth<ManageProduct>(endpoints.manageProduct(slug), token);
}

export async function createManageProduct(
  token: string,
  data: Record<string, unknown>,
): Promise<ManageProduct> {
  return apiFetchAuth<ManageProduct>(endpoints.manageProducts, token, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateManageProduct(
  token: string,
  slug: string,
  data: Record<string, unknown>,
): Promise<ManageProduct> {
  return apiFetchAuth<ManageProduct>(endpoints.manageProduct(slug), token, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export async function deleteManageProduct(token: string, slug: string): Promise<void> {
  await apiFetchAuth<void>(endpoints.manageProduct(slug), token, { method: "DELETE" });
}

export async function uploadManageProductImage(
  token: string,
  productSlug: string,
  file: File,
  options?: { is_main?: boolean; alt_text?: string; order?: number },
): Promise<ManageProductImage> {
  const formData = new FormData();
  formData.append("image", file);
  if (options?.is_main) formData.append("is_main", "true");
  if (options?.alt_text) formData.append("alt_text", options.alt_text);
  if (options?.order != null) formData.append("order", String(options.order));
  return apiFetchAuthFormData<ManageProductImage>(endpoints.manageProductImages(productSlug), token, formData);
}

export async function updateManageProductImage(
  token: string,
  productSlug: string,
  imageId: number,
  data: { is_main?: boolean; alt_text?: string; order?: number },
): Promise<ManageProductImage> {
  return apiFetchAuth<ManageProductImage>(endpoints.manageProductImage(productSlug, imageId), token, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export async function deleteManageProductImage(
  token: string,
  productSlug: string,
  imageId: number,
): Promise<void> {
  await apiFetchAuth<void>(endpoints.manageProductImage(productSlug, imageId), token, {
    method: "DELETE",
  });
}

export type ManageWeightOptionInput = {
  quantity: number;
  display_order?: number;
  is_active?: boolean;
};

export async function createManageProductWeightOption(
  token: string,
  productSlug: string,
  data: ManageWeightOptionInput,
): Promise<ProductWeightOption> {
  return apiFetchAuth<ProductWeightOption>(endpoints.manageProductWeightOptions(productSlug), token, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateManageProductWeightOption(
  token: string,
  productSlug: string,
  optionId: number,
  data: Partial<ManageWeightOptionInput>,
): Promise<ProductWeightOption> {
  return apiFetchAuth<ProductWeightOption>(
    endpoints.manageProductWeightOption(productSlug, optionId),
    token,
    { method: "PATCH", body: JSON.stringify(data) },
  );
}

export async function deleteManageProductWeightOption(
  token: string,
  productSlug: string,
  optionId: number,
): Promise<void> {
  await apiFetchAuth<void>(endpoints.manageProductWeightOption(productSlug, optionId), token, {
    method: "DELETE",
  });
}

// ——— Blog ———

export async function fetchManageBlogPost(token: string, slug: string): Promise<ManageBlogPost> {
  return apiFetchAuth<ManageBlogPost>(endpoints.manageBlogPost(slug), token);
}

export async function createManageBlogPost(
  token: string,
  data: FormData | Record<string, unknown>,
): Promise<ManageBlogPost> {
  if (data instanceof FormData) {
    return apiFetchAuthFormData<ManageBlogPost>(endpoints.manageBlog, token, data);
  }
  return apiFetchAuth<ManageBlogPost>(endpoints.manageBlog, token, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateManageBlogPost(
  token: string,
  slug: string,
  data: FormData | Record<string, unknown>,
): Promise<ManageBlogPost> {
  if (data instanceof FormData) {
    return apiFetchAuthFormData<ManageBlogPost>(endpoints.manageBlogPost(slug), token, data, "PATCH");
  }
  return apiFetchAuth<ManageBlogPost>(endpoints.manageBlogPost(slug), token, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export async function deleteManageBlogPost(token: string, slug: string): Promise<void> {
  await apiFetchAuth<void>(endpoints.manageBlogPost(slug), token, { method: "DELETE" });
}

// ——— Tutorials ———

export async function fetchManageTutorial(token: string, slug: string): Promise<ManageTutorial> {
  return apiFetchAuth<ManageTutorial>(endpoints.manageTutorial(slug), token);
}

export async function createManageTutorial(
  token: string,
  data: FormData | Record<string, unknown>,
): Promise<ManageTutorial> {
  if (data instanceof FormData) {
    return apiFetchAuthFormData<ManageTutorial>(endpoints.manageTutorials, token, data);
  }
  return apiFetchAuth<ManageTutorial>(endpoints.manageTutorials, token, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateManageTutorial(
  token: string,
  slug: string,
  data: FormData | Record<string, unknown>,
): Promise<ManageTutorial> {
  if (data instanceof FormData) {
    return apiFetchAuthFormData<ManageTutorial>(endpoints.manageTutorial(slug), token, data, "PATCH");
  }
  return apiFetchAuth<ManageTutorial>(endpoints.manageTutorial(slug), token, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export async function deleteManageTutorial(token: string, slug: string): Promise<void> {
  await apiFetchAuth<void>(endpoints.manageTutorial(slug), token, { method: "DELETE" });
}

// ——— Courses ———

export async function fetchManageCourse(token: string, slug: string): Promise<ManageCourse> {
  return apiFetchAuth<ManageCourse>(endpoints.manageCourse(slug), token);
}

export async function fetchManageCourses(token: string): Promise<ManageCourse[]> {
  return apiFetchAuth<ManageCourse[]>(endpoints.manageCourses, token);
}

export async function createManageCourse(
  token: string,
  data: FormData | Record<string, unknown>,
): Promise<ManageCourse> {
  if (data instanceof FormData) {
    return apiFetchAuthFormData<ManageCourse>(endpoints.manageCourses, token, data);
  }
  return apiFetchAuth<ManageCourse>(endpoints.manageCourses, token, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateManageCourse(
  token: string,
  slug: string,
  data: FormData | Record<string, unknown>,
): Promise<ManageCourse> {
  if (data instanceof FormData) {
    return apiFetchAuthFormData<ManageCourse>(endpoints.manageCourse(slug), token, data, "PATCH");
  }
  return apiFetchAuth<ManageCourse>(endpoints.manageCourse(slug), token, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export async function deleteManageCourse(token: string, slug: string): Promise<void> {
  await apiFetchAuth<void>(endpoints.manageCourse(slug), token, { method: "DELETE" });
}

export async function createManageCourseEpisode(
  token: string,
  courseSlug: string,
  data: Record<string, unknown>,
): Promise<ManageCourseEpisode> {
  return apiFetchAuth<ManageCourseEpisode>(endpoints.manageCourseEpisodes(courseSlug), token, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateManageCourseEpisode(
  token: string,
  courseSlug: string,
  episodeSlug: string,
  data: Record<string, unknown>,
): Promise<ManageCourseEpisode> {
  return apiFetchAuth<ManageCourseEpisode>(
    endpoints.manageCourseEpisode(courseSlug, episodeSlug),
    token,
    { method: "PATCH", body: JSON.stringify(data) },
  );
}

export async function deleteManageCourseEpisode(
  token: string,
  courseSlug: string,
  episodeSlug: string,
): Promise<void> {
  await apiFetchAuth<void>(endpoints.manageCourseEpisode(courseSlug, episodeSlug), token, {
    method: "DELETE",
  });
}

export async function fetchManageCourseLessons(
  token: string,
  courseSlug: string,
): Promise<ManageCourseLesson[]> {
  const data = await apiFetchAuth<{ lessons: ManageCourseLesson[] }>(
    endpoints.manageCourseLessons(courseSlug),
    token,
  );
  return data.lessons;
}

export async function createManageCourseLesson(
  token: string,
  courseSlug: string,
  data: Record<string, unknown>,
): Promise<ManageCourseLesson> {
  return apiFetchAuth<ManageCourseLesson>(endpoints.manageCourseLessons(courseSlug), token, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateManageCourseLesson(
  token: string,
  courseSlug: string,
  lessonSlug: string,
  data: Record<string, unknown>,
): Promise<ManageCourseLesson> {
  return apiFetchAuth<ManageCourseLesson>(
    endpoints.manageCourseLesson(courseSlug, lessonSlug),
    token,
    { method: "PATCH", body: JSON.stringify(data) },
  );
}

export async function deleteManageCourseLesson(
  token: string,
  courseSlug: string,
  lessonSlug: string,
): Promise<void> {
  await apiFetchAuth<void>(endpoints.manageCourseLesson(courseSlug, lessonSlug), token, {
    method: "DELETE",
  });
}

export async function fetchManageLessonQuiz(
  token: string,
  courseSlug: string,
  lessonSlug: string,
): Promise<ManageCourseQuiz | null> {
  const data = await apiFetchAuth<{ quiz: ManageCourseQuiz | null }>(
    endpoints.manageLessonQuiz(courseSlug, lessonSlug),
    token,
  );
  return data.quiz;
}

export async function saveManageLessonQuiz(
  token: string,
  courseSlug: string,
  lessonSlug: string,
  payload: Record<string, unknown>,
): Promise<ManageCourseQuiz> {
  const data = await apiFetchAuth<{ quiz: ManageCourseQuiz }>(
    endpoints.manageLessonQuiz(courseSlug, lessonSlug),
    token,
    { method: "PUT", body: JSON.stringify(payload) },
  );
  return data.quiz;
}
