"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getStoredToken, useAuth } from "@/context/AuthContext";
import { SuperuserGuard } from "@/components/manage/SuperuserGuard";
import { ManageLayout } from "@/components/manage/ManageLayout";
import { ManageFormActions } from "@/components/manage/forms/ManageFormActions";
import {
  ManageCheckbox,
  ManageFileInput,
  ManageFormSection,
  ManageTextInput,
  ManageTextarea,
  RichTextEditor,
} from "@/components/manage/forms";
import {
  createManageBlogPost,
  fetchManageBlogPost,
  updateManageBlogPost,
  uploadManageImage,
} from "@/lib/api/manage";
import { normalizeSlugParam } from "@/lib/constants/config";
import { manageCancelRoute } from "@/lib/constants/manage";
import { fa } from "@/lib/i18n/fa";
import { routes } from "@/lib/constants/routes";
import { revalidateBlogCaches } from "@/lib/api/revalidate";

type Props = {
  title: string;
  mode: "create" | "edit";
  slug?: string;
};

export function ManageBlogFormClient({ title, mode, slug: initialSlug }: Props) {
  const router = useRouter();
  const { token, loading: authLoading } = useAuth();
  const slugParam = initialSlug ? normalizeSlugParam(initialSlug) : "";
  const [loading, setLoading] = useState(mode === "edit");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [messageTone, setMessageTone] = useState<"success" | "error" | "info">("info");
  const [postSlug, setPostSlug] = useState(slugParam);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);

  const [postTitle, setPostTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [body, setBody] = useState("");
  const [isPublished, setIsPublished] = useState(true);

  const uploadEditorImage = useCallback(
    async (file: File) => {
      if (!token) throw new Error(fa.manage.loginRequired);
      return uploadManageImage(token, file);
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
    void fetchManageBlogPost(authToken, slugParam)
      .then((post) => {
        if (cancelled) return;
        setPostSlug(post.slug);
        setPostTitle(post.title);
        setSlug(post.slug);
        setExcerpt(post.excerpt ?? "");
        setBody(post.body);
        setIsPublished(post.is_published);
        setThumbnailUrl(post.thumbnail_url);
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
    if (!token) return;

    setBusy(true);
    setMessage("");

    const fields = {
      title: postTitle.trim(),
      slug: slug.trim() || undefined,
      excerpt: excerpt.trim(),
      body,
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
          mode === "edit" && postSlug
            ? await updateManageBlogPost(token, postSlug, formData)
            : await createManageBlogPost(token, formData);
      } else {
        saved =
          mode === "edit" && postSlug
            ? await updateManageBlogPost(token, postSlug, fields)
            : await createManageBlogPost(token, fields);
      }
      setPostSlug(saved.slug);
      setSlug(saved.slug);
      setThumbnailUrl(saved.thumbnail_url);
      setThumbnailFile(null);
      setMessage(fa.manage.forms.saveSuccess);
      setMessageTone("success");
      void revalidateBlogCaches(token, saved.slug);
      if (mode === "create") {
        router.replace(routes.manageBlogEdit(saved.slug));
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
      <ManageLayout title={title} subtitle={fa.manage.newBlogDesc}>
        <form onSubmit={handleSubmit} className="space-y-6">
          <ManageFormSection title={fa.manage.forms.basicInfo}>
            <ManageTextInput
              id="blog-title"
              label={fa.manage.forms.title}
              value={postTitle}
              onChange={setPostTitle}
              required
            />
            <ManageTextInput
              id="blog-slug"
              label={fa.manage.forms.slug}
              value={slug}
              onChange={setSlug}
              hint={fa.manage.forms.slugHint}
              dir="ltr"
            />
            <ManageTextarea
              id="blog-excerpt"
              label={fa.manage.forms.excerpt}
              value={excerpt}
              onChange={setExcerpt}
              hint={fa.manage.forms.excerptHint}
              rows={3}
            />
            <ManageFileInput
              id="blog-thumbnail"
              label={fa.manage.forms.thumbnail}
              accept="image/*"
              onChange={setThumbnailFile}
            />
            {thumbnailUrl && !thumbnailFile ? (
              <p className="text-xs text-muted-foreground">
                تصویر فعلی: <span dir="ltr">{thumbnailUrl}</span>
              </p>
            ) : null}
            <ManageCheckbox
              id="blog-published"
              label={fa.manage.forms.isPublished}
              checked={isPublished}
              onChange={setIsPublished}
            />
          </ManageFormSection>

          <ManageFormSection title={fa.manage.forms.content} description={fa.manage.forms.richTextHint}>
            <RichTextEditor
              id="blog-body"
              label={fa.manage.forms.body}
              value={body}
              onChange={setBody}
              onUploadImage={token ? uploadEditorImage : undefined}
              required
              height={480}
            />
          </ManageFormSection>

          <ManageFormActions
            busy={busy}
            message={message}
            messageTone={messageTone}
            cancelHref={
              mode === "edit" && (postSlug || slugParam)
                ? manageCancelRoute("blog", postSlug || slugParam)
                : routes.manage
            }
          />
        </form>
      </ManageLayout>
    </SuperuserGuard>
  );
}
