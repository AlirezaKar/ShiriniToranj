"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getStoredToken, useAuth } from "@/context/AuthContext";
import { SuperuserGuard } from "@/components/manage/SuperuserGuard";
import { ManageLayout } from "@/components/manage/ManageLayout";
import { ManageFormActions } from "@/components/manage/forms/ManageFormActions";
import { ManageVideoSourceField } from "@/components/manage/forms/ManageVideoSourceField";
import {
  ManageCheckbox,
  ManageFileInput,
  ManageFormSection,
  ManageTextarea,
  ManageTextInput,
} from "@/components/manage/forms";
import {
  createManageTutorial,
  fetchManageTutorial,
  updateManageTutorial,
  uploadManageVideo,
} from "@/lib/api/manage";
import { normalizeSlugParam } from "@/lib/constants/config";
import { manageCancelRoute } from "@/lib/constants/manage";
import { fa } from "@/lib/i18n/fa";
import { routes } from "@/lib/constants/routes";

type Props = {
  title: string;
  mode: "create" | "edit";
  slug?: string;
};

export function ManageTutorialFormClient({ title, mode, slug: initialSlug }: Props) {
  const router = useRouter();
  const { token, loading: authLoading } = useAuth();
  const slugParam = initialSlug ? normalizeSlugParam(initialSlug) : "";
  const [tutorialSlug, setTutorialSlug] = useState(slugParam);
  const [loading, setLoading] = useState(mode === "edit");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [messageTone, setMessageTone] = useState<"success" | "error" | "info">("info");
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);

  const [tutorialTitle, setTutorialTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [isPublished, setIsPublished] = useState(true);

  const uploadVideo = useCallback(
    async (file: File) => {
      if (!token) throw new Error(fa.manage.loginRequired);
      return uploadManageVideo(token, file);
    },
    [token],
  );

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
    void fetchManageTutorial(authToken, slugParam)
      .then((tutorial) => {
        if (cancelled) return;
        setTutorialSlug(tutorial.slug);
        setTutorialTitle(tutorial.title);
        setSlug(tutorial.slug);
        setDescription(tutorial.description);
        setVideoUrl(tutorial.video_url);
        setIsPublished(tutorial.is_published);
        setThumbnailUrl(tutorial.thumbnail_url);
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

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!token || !videoUrl.trim()) return;
    setBusy(true);
    setMessage("");

    const fields = {
      title: tutorialTitle.trim(),
      slug: slug.trim() || undefined,
      description: description.trim(),
      video_url: videoUrl.trim(),
      is_published: isPublished,
    };

    try {
      let saved;
      if (thumbnailFile) {
        const formData = new FormData();
        Object.entries(fields).forEach(([key, value]) => {
          if (value !== undefined) formData.append(key, String(value));
        });
        formData.append("thumbnail", thumbnailFile);
        saved =
          mode === "edit" && tutorialSlug
            ? await updateManageTutorial(token, tutorialSlug, formData)
            : await createManageTutorial(token, formData);
      } else {
        saved =
          mode === "edit" && tutorialSlug
            ? await updateManageTutorial(token, tutorialSlug, fields)
            : await createManageTutorial(token, fields);
      }
      setTutorialSlug(saved.slug);
      setSlug(saved.slug);
      setThumbnailUrl(saved.thumbnail_url);
      setThumbnailFile(null);
      setMessage(fa.manage.forms.saveSuccess);
      setMessageTone("success");
      if (mode === "create") {
        router.replace(routes.manageTutorialEdit(saved.slug));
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
      <ManageLayout title={title} subtitle={fa.manage.newTutorialDesc}>
        <form onSubmit={handleSubmit} className="space-y-6">
          <ManageFormSection title={fa.manage.forms.basicInfo}>
            <ManageTextInput
              id="tutorial-title"
              label={fa.manage.forms.title}
              value={tutorialTitle}
              onChange={setTutorialTitle}
              required
            />
            <ManageTextInput
              id="tutorial-slug"
              label={fa.manage.forms.slug}
              value={slug}
              onChange={setSlug}
              hint={fa.manage.forms.slugHint}
              dir="ltr"
            />
            <ManageTextarea
              id="tutorial-description"
              label={fa.manage.forms.shortDescription}
              value={description}
              onChange={setDescription}
              required
              rows={4}
            />
            <ManageFileInput
              id="tutorial-thumbnail"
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
              id="tutorial-published"
              label={fa.manage.forms.isPublishedTutorial}
              checked={isPublished}
              onChange={setIsPublished}
            />
          </ManageFormSection>

          <ManageFormSection title={fa.manage.forms.videoSource}>
            <ManageVideoSourceField
              id="tutorial-video"
              videoUrl={videoUrl}
              onVideoUrlChange={setVideoUrl}
              onUploadVideo={uploadVideo}
              required
            />
          </ManageFormSection>

          <ManageFormActions
            busy={busy}
            message={message}
            messageTone={messageTone}
            cancelHref={
              mode === "edit" && (tutorialSlug || slugParam)
                ? manageCancelRoute("tutorial", tutorialSlug || slugParam)
                : routes.manage
            }
          />
        </form>
      </ManageLayout>
    </SuperuserGuard>
  );
}
