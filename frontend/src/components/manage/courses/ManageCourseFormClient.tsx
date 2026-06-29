"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getStoredToken, useAuth } from "@/context/AuthContext";
import { SuperuserGuard } from "@/components/manage/SuperuserGuard";
import { ManageLayout } from "@/components/manage/ManageLayout";
import { ManageCourseLessonsEditor } from "@/components/manage/courses/ManageCourseLessonsEditor";
import { ManageFormActions } from "@/components/manage/forms/ManageFormActions";
import {
  ManageCheckbox,
  ManageFileInput,
  ManageFormSection,
  ManageNumberInput,
  ManageSelect,
  ManageTextInput,
  RichTextEditor,
} from "@/components/manage/forms";
import {
  createManageCourse,
  fetchManageCourse,
  updateManageCourse,
  uploadManageImage,
  uploadManageVideo,
} from "@/lib/api/manage";
import { fetchInstructorUserOptions } from "@/lib/api/instructors";
import { normalizeSlugParam } from "@/lib/constants/config";
import { manageCancelRoute } from "@/lib/constants/manage";
import { fa } from "@/lib/i18n/fa";
import { routes } from "@/lib/constants/routes";
import type { ManageCourseLesson } from "@/types/manage";

type Props = {
  title: string;
  mode: "create" | "edit";
  slug?: string;
};

export function ManageCourseFormClient({ title, mode, slug: initialSlug }: Props) {
  const router = useRouter();
  const { token, loading: authLoading, user } = useAuth();
  const slugParam = initialSlug ? normalizeSlugParam(initialSlug) : "";
  const [courseSlug, setCourseSlug] = useState(slugParam);
  const [lessons, setLessons] = useState<ManageCourseLesson[]>([]);
  const [instructorOptions, setInstructorOptions] = useState<
    { id: number; username: string; display_name: string }[]
  >([]);
  const [loading, setLoading] = useState(mode === "edit");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [messageTone, setMessageTone] = useState<"success" | "error" | "info">("info");
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);

  const [courseTitle, setCourseTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [instructorId, setInstructorId] = useState<string>("");
  const [level, setLevel] = useState("beginner");
  const [isFree, setIsFree] = useState(false);
  const [price, setPrice] = useState<number | "">("");
  const [allowVideoDownload, setAllowVideoDownload] = useState(false);
  const [isPublished, setIsPublished] = useState(true);

  const uploadEditorImage = useCallback(
    async (file: File) => {
      if (!token) throw new Error(fa.manage.loginRequired);
      return uploadManageImage(token, file);
    },
    [token],
  );

  const uploadVideo = useCallback(
    async (file: File) => {
      if (!token) throw new Error(fa.manage.loginRequired);
      return uploadManageVideo(token, file);
    },
    [token],
  );

  useEffect(() => {
    if (authLoading || !token) return;
    void fetchInstructorUserOptions(token)
      .then(setInstructorOptions)
      .catch(() => undefined);
  }, [authLoading, token]);

  useEffect(() => {
    if (authLoading || mode !== "edit" || !slugParam) {
      if (!authLoading && mode !== "create") setLoading(false);
      return;
    }

    const authToken = token ?? getStoredToken();
    if (!authToken) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    void fetchManageCourse(authToken, slugParam)
      .then((course) => {
        if (cancelled) return;
        setCourseSlug(course.slug);
        setCourseTitle(course.title);
        setSlug(course.slug);
        setDescription(course.description);
        setInstructorId(course.instructor_id != null ? String(course.instructor_id) : "");
        setLevel(course.level);
        setIsFree(course.is_free);
        setPrice(course.price ?? "");
        setAllowVideoDownload(course.allow_video_download ?? false);
        setIsPublished(course.is_published);
        setThumbnailUrl(course.thumbnail_url);
        setLessons(course.lessons ?? []);
      })
      .catch((err) => {
        if (cancelled) return;
        setMessage(err instanceof Error ? err.message : fa.manage.forms.loadError);
        setMessageTone("error");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authLoading, token, mode, slugParam]);

  useEffect(() => {
    if (instructorId || !user?.id) return;
    setInstructorId(String(user.id));
  }, [instructorId, user?.id]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!token) return;
    setBusy(true);
    setMessage("");

    const fields: Record<string, unknown> = {
      title: courseTitle.trim(),
      slug: slug.trim() || undefined,
      description,
      instructor_id: instructorId ? Number(instructorId) : null,
      level,
      is_free: isFree,
      price: isFree ? null : price === "" ? null : price,
      allow_video_download: allowVideoDownload,
      is_published: isPublished,
    };

    try {
      let saved;
      if (thumbnailFile) {
        const formData = new FormData();
        Object.entries(fields).forEach(([key, value]) => {
          if (value === null) formData.append(key, "");
          else if (value !== undefined) formData.append(key, String(value));
        });
        formData.append("thumbnail", thumbnailFile);
        saved =
          mode === "edit" && courseSlug
            ? await updateManageCourse(token, courseSlug, formData)
            : await createManageCourse(token, formData);
      } else {
        saved =
          mode === "edit" && courseSlug
            ? await updateManageCourse(token, courseSlug, fields)
            : await createManageCourse(token, fields);
      }
      setCourseSlug(saved.slug);
      setSlug(saved.slug);
      setThumbnailUrl(saved.thumbnail_url);
      setLessons(saved.lessons ?? []);
      setThumbnailFile(null);
      setMessage(fa.manage.forms.saveSuccess);
      setMessageTone("success");
      if (mode === "create") {
        router.replace(routes.manageCourseEdit(saved.slug));
      }
    } catch (err) {
      setMessage(err instanceof Error ? err.message : fa.manage.forms.saveError);
      setMessageTone("error");
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <SuperuserGuard>
        <p className="p-8 text-center text-muted-foreground">{fa.common.loading}</p>
      </SuperuserGuard>
    );
  }

  return (
    <SuperuserGuard>
      <ManageLayout title={title} subtitle={fa.manage.newCourseDesc}>
        <form onSubmit={handleSubmit} className="space-y-6">
          <ManageFormSection title={fa.manage.forms.basicInfo}>
            <ManageTextInput
              id="course-title"
              label={fa.manage.forms.title}
              value={courseTitle}
              onChange={setCourseTitle}
              required
            />
            <ManageTextInput
              id="course-slug"
              label={fa.manage.forms.slug}
              value={slug}
              onChange={setSlug}
              hint={fa.manage.forms.slugHint}
              dir="ltr"
            />
            <ManageSelect
              id="course-instructor"
              label={fa.manage.forms.instructor}
              value={instructorId}
              onChange={setInstructorId}
              options={instructorOptions.map((option) => ({
                value: String(option.id),
                label: option.display_name,
              }))}
            />
            <ManageSelect
              id="course-level"
              label={fa.manage.forms.level}
              value={level}
              onChange={setLevel}
              options={[
                { value: "beginner", label: fa.manage.forms.levelBeginner },
                { value: "intermediate", label: fa.manage.forms.levelIntermediate },
                { value: "advanced", label: fa.manage.forms.levelAdvanced },
              ]}
            />
            <ManageCheckbox
              id="course-free"
              label={fa.manage.forms.isFree}
              checked={isFree}
              onChange={setIsFree}
            />
            {!isFree ? (
              <ManageNumberInput
                id="course-price"
                label={fa.manage.forms.price}
                value={price}
                onChange={setPrice}
                min={0}
                required
              />
            ) : null}
            <ManageFileInput
              id="course-thumbnail"
              label={fa.manage.forms.thumbnail}
              accept="image/*"
              onChange={setThumbnailFile}
            />
            {thumbnailUrl && !thumbnailFile ? (
              <p className="text-xs text-muted-foreground" dir="ltr">
                {thumbnailUrl}
              </p>
            ) : null}
            <ManageCheckbox
              id="course-published"
              label={fa.manage.forms.isPublished}
              checked={isPublished}
              onChange={setIsPublished}
            />
            <ManageCheckbox
              id="course-allow-download"
              label={fa.courses.downloadVideo}
              checked={allowVideoDownload}
              onChange={setAllowVideoDownload}
            />
          </ManageFormSection>

          <ManageFormSection title={fa.manage.forms.content} description={fa.manage.forms.richTextHint}>
            <RichTextEditor
              id="course-description"
              label={fa.manage.forms.shortDescription}
              value={description}
              onChange={setDescription}
              onUploadImage={token ? uploadEditorImage : undefined}
              required
              height={420}
            />
          </ManageFormSection>

          {courseSlug && token ? (
            <ManageCourseLessonsEditor
              courseSlug={courseSlug}
              token={token}
              lessons={lessons}
              onChange={setLessons}
              onUploadVideo={uploadVideo}
            />
          ) : (
            <p className="text-sm text-muted-foreground">{fa.manage.forms.episodesNeedCourse}</p>
          )}

          <ManageFormActions
            busy={busy}
            message={message}
            messageTone={messageTone}
            cancelHref={
              mode === "edit" && (courseSlug || slugParam)
                ? manageCancelRoute("course", courseSlug || slugParam)
                : routes.manage
            }
          />
        </form>
      </ManageLayout>
    </SuperuserGuard>
  );
}
