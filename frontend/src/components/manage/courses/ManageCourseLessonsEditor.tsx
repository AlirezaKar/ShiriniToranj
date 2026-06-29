"use client";

import { useState } from "react";
import {
  createManageCourseEpisode,
  createManageCourseLesson,
  deleteManageCourseEpisode,
  deleteManageCourseLesson,
  updateManageCourseEpisode,
} from "@/lib/api/manage";
import { ManageQuizEditor } from "@/components/manage/courses/ManageQuizEditor";
import { ManageCheckbox } from "@/components/manage/forms/ManageCheckbox";
import { ManageFormSection } from "@/components/manage/forms/ManageFormSection";
import { ManageNumberInput } from "@/components/manage/forms/ManageNumberInput";
import { ManageTextInput } from "@/components/manage/forms/ManageTextInput";
import { ManageTextarea } from "@/components/manage/forms/ManageTextarea";
import { ManageVideoSourceField } from "@/components/manage/forms/ManageVideoSourceField";
import { fa } from "@/lib/i18n/fa";
import type { ManageCourseEpisode, ManageCourseLesson } from "@/types/manage";

type DraftLesson = { title: string; slug: string; description: string; order: number | "" };
type DraftEpisode = {
  title: string;
  slug: string;
  video_url: string;
  is_preview: boolean;
  description: string;
  order: number | "";
};

const emptyLesson = (): DraftLesson => ({ title: "", slug: "", description: "", order: "" });
const emptyEpisode = (): DraftEpisode => ({
  title: "",
  slug: "",
  video_url: "",
  is_preview: false,
  description: "",
  order: "",
});

type Props = {
  courseSlug: string;
  token: string;
  lessons: ManageCourseLesson[];
  onChange: (lessons: ManageCourseLesson[]) => void;
  onUploadVideo: (file: File) => Promise<string>;
};

export function ManageCourseLessonsEditor({
  courseSlug,
  token,
  lessons,
  onChange,
  onUploadVideo,
}: Props) {
  const [lessonDraft, setLessonDraft] = useState<DraftLesson>(emptyLesson());
  const [episodeDrafts, setEpisodeDrafts] = useState<Record<number, DraftEpisode>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function getEpisodeDraft(lessonId: number): DraftEpisode {
    return episodeDrafts[lessonId] ?? emptyEpisode();
  }

  function setEpisodeDraft(lessonId: number, patch: Partial<DraftEpisode>) {
    setEpisodeDrafts((prev) => ({
      ...prev,
      [lessonId]: { ...getEpisodeDraft(lessonId), ...patch },
    }));
  }

  async function handleAddLesson() {
    if (!lessonDraft.title.trim()) return;
    setBusy(true);
    setError("");
    try {
      const created = await createManageCourseLesson(token, courseSlug, {
        title: lessonDraft.title.trim(),
        slug: lessonDraft.slug.trim() || undefined,
        description: lessonDraft.description,
        order: lessonDraft.order === "" ? lessons.length : lessonDraft.order,
      });
      onChange([...lessons, created].sort((a, b) => a.order - b.order));
      setLessonDraft(emptyLesson());
    } catch (err) {
      setError(err instanceof Error ? err.message : fa.common.error);
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteLesson(lesson: ManageCourseLesson) {
    if (!window.confirm(fa.manage.deleteConfirm(lesson.title))) return;
    setBusy(true);
    setError("");
    try {
      await deleteManageCourseLesson(token, courseSlug, lesson.slug);
      onChange(lessons.filter((item) => item.id !== lesson.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : fa.common.error);
    } finally {
      setBusy(false);
    }
  }

  async function handleAddEpisode(lesson: ManageCourseLesson) {
    const draft = getEpisodeDraft(lesson.id);
    if (!draft.title.trim() || !draft.video_url.trim()) return;
    setBusy(true);
    setError("");
    try {
      const created = await createManageCourseEpisode(token, courseSlug, {
        lesson_id: lesson.id,
        title: draft.title.trim(),
        slug: draft.slug.trim() || undefined,
        video_url: draft.video_url.trim(),
        is_preview: draft.is_preview,
        description: draft.description,
        order: draft.order === "" ? lesson.episodes.length : draft.order,
      });
      onChange(
        lessons.map((item) =>
          item.id === lesson.id
            ? {
                ...item,
                episodes: [...item.episodes, created].sort((a, b) => a.order - b.order),
              }
            : item,
        ),
      );
      setEpisodeDraft(lesson.id, emptyEpisode());
    } catch (err) {
      setError(err instanceof Error ? err.message : fa.common.error);
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteEpisode(lesson: ManageCourseLesson, episode: ManageCourseEpisode) {
    if (!window.confirm(fa.manage.deleteConfirm(episode.title))) return;
    setBusy(true);
    setError("");
    try {
      await deleteManageCourseEpisode(token, courseSlug, episode.slug);
      onChange(
        lessons.map((item) =>
          item.id === lesson.id
            ? { ...item, episodes: item.episodes.filter((e) => e.id !== episode.id) }
            : item,
        ),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : fa.common.error);
    } finally {
      setBusy(false);
    }
  }

  async function handleTogglePreview(lesson: ManageCourseLesson, episode: ManageCourseEpisode) {
    setBusy(true);
    setError("");
    try {
      const updated = await updateManageCourseEpisode(token, courseSlug, episode.slug, {
        is_preview: !episode.is_preview,
      });
      onChange(
        lessons.map((item) =>
          item.id === lesson.id
            ? {
                ...item,
                episodes: item.episodes.map((e) => (e.id === updated.id ? updated : e)),
              }
            : item,
        ),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : fa.common.error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <ManageFormSection title={fa.manage.forms.lessons} description={fa.manage.forms.lessonsHint}>
      <div className="space-y-6">
        {lessons.map((lesson, lessonIndex) => {
          const draft = getEpisodeDraft(lesson.id);
          return (
            <div key={lesson.id} className="rounded-xl border border-border p-4">
              <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold">
                    {lessonIndex + 1}. {lesson.title}
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground" dir="ltr">
                    {lesson.slug}
                  </p>
                </div>
                {lessons.length > 1 ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleDeleteLesson(lesson)}
                    className="text-xs text-sale hover:underline"
                  >
                    {fa.manage.forms.removeLesson}
                  </button>
                ) : null}
              </div>

              {lesson.episodes.length > 0 ? (
                <ol className="mb-4 space-y-2">
                  {lesson.episodes.map((episode, index) => (
                    <li
                      key={episode.id}
                      className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-border/60 p-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium">
                          {index + 1}. {episode.title}
                        </p>
                        <p className="mt-1 truncate text-xs text-muted-foreground" dir="ltr">
                          {episode.video_url}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleTogglePreview(lesson, episode)}
                          className="text-xs text-primary hover:underline"
                        >
                          {episode.is_preview ? "لغو پیش‌نمایش" : fa.manage.forms.episodePreview}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleDeleteEpisode(lesson, episode)}
                          className="text-xs text-sale hover:underline"
                        >
                          {fa.manage.forms.removeEpisode}
                        </button>
                      </div>
                    </li>
                  ))}
                </ol>
              ) : null}

              <div className="mb-4 space-y-3 rounded-lg border border-dashed border-border p-3">
                <h4 className="text-sm font-semibold">{fa.manage.forms.addEpisode}</h4>
                <ManageTextInput
                  id={`episode-title-${lesson.id}`}
                  label={fa.manage.forms.episodeTitle}
                  value={draft.title}
                  onChange={(value) => setEpisodeDraft(lesson.id, { title: value })}
                  required
                />
                <ManageVideoSourceField
                  id={`episode-video-${lesson.id}`}
                  videoUrl={draft.video_url}
                  onVideoUrlChange={(value) => setEpisodeDraft(lesson.id, { video_url: value })}
                  onUploadVideo={onUploadVideo}
                  required
                />
                <ManageCheckbox
                  id={`episode-preview-${lesson.id}`}
                  label={fa.manage.forms.episodePreview}
                  checked={draft.is_preview}
                  onChange={(checked) => setEpisodeDraft(lesson.id, { is_preview: checked })}
                />
                <button
                  type="button"
                  disabled={busy || !draft.title.trim() || !draft.video_url.trim()}
                  onClick={() => void handleAddEpisode(lesson)}
                  className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60"
                >
                  {fa.manage.forms.saveEpisode}
                </button>
              </div>

              <ManageQuizEditor courseSlug={courseSlug} lessonSlug={lesson.slug} token={token} />
            </div>
          );
        })}
      </div>

      <div className="space-y-4 rounded-lg border border-dashed border-border p-4">
        <h3 className="text-sm font-semibold">{fa.manage.forms.addLesson}</h3>
        <ManageTextInput
          id="lesson-title"
          label={fa.manage.forms.lessonTitle}
          value={lessonDraft.title}
          onChange={(value) => setLessonDraft((prev) => ({ ...prev, title: value }))}
          required
        />
        <ManageTextInput
          id="lesson-slug"
          label={fa.manage.forms.slug}
          value={lessonDraft.slug}
          onChange={(value) => setLessonDraft((prev) => ({ ...prev, slug: value }))}
          hint={fa.manage.forms.slugHint}
          dir="ltr"
        />
        <ManageTextarea
          id="lesson-description"
          label={fa.manage.forms.shortDescription}
          value={lessonDraft.description}
          onChange={(value) => setLessonDraft((prev) => ({ ...prev, description: value }))}
          rows={2}
        />
        <button
          type="button"
          disabled={busy || !lessonDraft.title.trim()}
          onClick={() => void handleAddLesson()}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60"
        >
          {fa.manage.forms.saveLesson}
        </button>
      </div>

      {error ? <p className="text-sm text-sale">{error}</p> : null}
    </ManageFormSection>
  );
}
