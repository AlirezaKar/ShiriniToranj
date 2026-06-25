"use client";

import { useState } from "react";
import {
  createManageCourseEpisode,
  deleteManageCourseEpisode,
  updateManageCourseEpisode,
} from "@/lib/api/manage";
import { ManageCheckbox } from "@/components/manage/forms/ManageCheckbox";
import { ManageFormSection } from "@/components/manage/forms/ManageFormSection";
import { ManageNumberInput } from "@/components/manage/forms/ManageNumberInput";
import { ManageTextInput } from "@/components/manage/forms/ManageTextInput";
import { ManageTextarea } from "@/components/manage/forms/ManageTextarea";
import { ManageVideoSourceField } from "@/components/manage/forms/ManageVideoSourceField";
import { fa } from "@/lib/i18n/fa";
import type { ManageCourseEpisode } from "@/types/manage";

type DraftEpisode = {
  title: string;
  slug: string;
  video_url: string;
  is_preview: boolean;
  description: string;
  order: number | "";
};

const emptyDraft = (): DraftEpisode => ({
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
  episodes: ManageCourseEpisode[];
  onChange: (episodes: ManageCourseEpisode[]) => void;
  onUploadVideo: (file: File) => Promise<string>;
};

export function ManageCourseEpisodesEditor({
  courseSlug,
  token,
  episodes,
  onChange,
  onUploadVideo,
}: Props) {
  const [draft, setDraft] = useState<DraftEpisode>(emptyDraft);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleAddEpisode() {
    if (!draft.title.trim() || !draft.video_url.trim()) return;
    setBusy(true);
    setError("");
    try {
      const created = await createManageCourseEpisode(token, courseSlug, {
        title: draft.title.trim(),
        slug: draft.slug.trim() || undefined,
        video_url: draft.video_url.trim(),
        is_preview: draft.is_preview,
        description: draft.description,
        order: draft.order === "" ? episodes.length : draft.order,
      });
      onChange([...episodes, created].sort((a, b) => a.order - b.order));
      setDraft(emptyDraft());
    } catch (err) {
      setError(err instanceof Error ? err.message : fa.common.error);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(episode: ManageCourseEpisode) {
    if (!window.confirm(fa.manage.deleteConfirm(episode.title))) return;
    setBusy(true);
    setError("");
    try {
      await deleteManageCourseEpisode(token, courseSlug, episode.slug);
      onChange(episodes.filter((item) => item.id !== episode.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : fa.common.error);
    } finally {
      setBusy(false);
    }
  }

  async function handleTogglePreview(episode: ManageCourseEpisode) {
    setBusy(true);
    setError("");
    try {
      const updated = await updateManageCourseEpisode(token, courseSlug, episode.slug, {
        is_preview: !episode.is_preview,
      });
      onChange(episodes.map((item) => (item.id === updated.id ? updated : item)));
    } catch (err) {
      setError(err instanceof Error ? err.message : fa.common.error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <ManageFormSection title={fa.manage.forms.episodes} description={fa.manage.forms.episodesHint}>
      {episodes.length > 0 ? (
        <ol className="space-y-3">
          {episodes.map((episode, index) => (
            <li
              key={episode.id}
              className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-border p-4"
            >
              <div className="min-w-0 flex-1">
                <p className="font-medium">
                  {index + 1}. {episode.title}
                </p>
                <p className="mt-1 truncate text-xs text-muted-foreground" dir="ltr">
                  {episode.video_url}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {episode.duration_minutes} {fa.manage.forms.durationMinutes}
                  {episode.is_preview ? ` · ${fa.manage.forms.episodePreview}` : ""}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleTogglePreview(episode)}
                  className="text-xs text-primary hover:underline"
                >
                  {episode.is_preview ? "لغو پیش‌نمایش" : fa.manage.forms.episodePreview}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleDelete(episode)}
                  className="text-xs text-sale hover:underline"
                >
                  {fa.manage.forms.removeEpisode}
                </button>
              </div>
            </li>
          ))}
        </ol>
      ) : null}

      <div className="space-y-4 rounded-lg border border-dashed border-border p-4">
        <h3 className="text-sm font-semibold">{fa.manage.forms.addEpisode}</h3>
        <ManageTextInput
          id="episode-title"
          label={fa.manage.forms.episodeTitle}
          value={draft.title}
          onChange={(value) => setDraft((prev) => ({ ...prev, title: value }))}
          required
        />
        <ManageTextInput
          id="episode-slug"
          label={fa.manage.forms.slug}
          value={draft.slug}
          onChange={(value) => setDraft((prev) => ({ ...prev, slug: value }))}
          hint={fa.manage.forms.slugHint}
          dir="ltr"
        />
        <ManageVideoSourceField
          id="episode-video"
          videoUrl={draft.video_url}
          onVideoUrlChange={(value) => setDraft((prev) => ({ ...prev, video_url: value }))}
          onUploadVideo={onUploadVideo}
          required
        />
        <ManageNumberInput
          id="episode-order"
          label={fa.manage.forms.episodeOrder}
          value={draft.order}
          onChange={(value) => setDraft((prev) => ({ ...prev, order: value }))}
          min={0}
        />
        <ManageTextarea
          id="episode-description"
          label={fa.manage.forms.shortDescription}
          value={draft.description}
          onChange={(value) => setDraft((prev) => ({ ...prev, description: value }))}
          rows={3}
        />
        <ManageCheckbox
          id="episode-preview"
          label={fa.manage.forms.episodePreview}
          checked={draft.is_preview}
          onChange={(checked) => setDraft((prev) => ({ ...prev, is_preview: checked }))}
        />
        <button
          type="button"
          disabled={busy || !draft.title.trim() || !draft.video_url.trim()}
          onClick={() => void handleAddEpisode()}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60"
        >
          {fa.manage.forms.saveEpisode}
        </button>
      </div>

      {error ? <p className="text-sm text-sale">{error}</p> : null}
    </ManageFormSection>
  );
}
