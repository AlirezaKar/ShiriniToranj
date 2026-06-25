"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getStoredToken, useAuth } from "@/context/AuthContext";
import { SuperuserGuard } from "@/components/manage/SuperuserGuard";
import { ManageLayout } from "@/components/manage/ManageLayout";
import { ManageFormActions } from "@/components/manage/forms/ManageFormActions";
import {
  ManageCheckbox,
  ManageFileInput,
  ManageFormSection,
  ManageNumberInput,
  ManageSelect,
  ManageTextarea,
  ManageTextInput,
} from "@/components/manage/forms";
import {
  createManageCategory,
  fetchManageCategories,
  fetchManageCategory,
  updateManageCategory,
} from "@/lib/api/manage";
import { normalizeSlugParam } from "@/lib/constants/config";
import { manageCancelRoute } from "@/lib/constants/manage";
import { fa } from "@/lib/i18n/fa";
import { routes } from "@/lib/constants/routes";
import { revalidateCategoryCaches } from "@/lib/api/revalidate";
import type { ManageCategory } from "@/types/manage";

type Props = {
  title: string;
  mode: "create" | "edit";
  slug?: string;
};

export function ManageCategoryFormClient({ title, mode, slug: initialSlug }: Props) {
  const router = useRouter();
  const { token, loading: authLoading } = useAuth();
  const slugParam = initialSlug ? normalizeSlugParam(initialSlug) : "";
  const [categorySlug, setCategorySlug] = useState(slugParam);
  const [categories, setCategories] = useState<ManageCategory[]>([]);
  const [loading, setLoading] = useState(mode === "edit");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [messageTone, setMessageTone] = useState<"success" | "error" | "info">("info");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [parentId, setParentId] = useState("");
  const [order, setOrder] = useState<number | "">(0);
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (!token) return;
    void fetchManageCategories(token).then(setCategories).catch(() => setCategories([]));
  }, [token]);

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
    void fetchManageCategory(authToken, slugParam)
      .then((category) => {
        if (cancelled) return;
        setCategorySlug(category.slug);
        setName(category.name);
        setSlug(category.slug);
        setDescription(category.description ?? "");
        setParentId(category.parent_id ? String(category.parent_id) : "");
        setOrder(category.order);
        setIsActive(category.is_active);
        setImageUrl(category.image_url);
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

    const fields: Record<string, unknown> = {
      name: name.trim(),
      slug: slug.trim() || undefined,
      description: description.trim(),
      parent_id: parentId ? Number(parentId) : null,
      order: order === "" ? 0 : order,
      is_active: isActive,
    };

    try {
      let saved;
      if (imageFile) {
        const formData = new FormData();
        Object.entries(fields).forEach(([key, value]) => {
          if (value === null || value === "") return;
          if (value !== undefined) formData.append(key, String(value));
        });
        formData.append("image", imageFile);
        saved =
          mode === "edit" && categorySlug
            ? await updateManageCategory(token, categorySlug, formData)
            : await createManageCategory(token, formData);
      } else {
        saved =
          mode === "edit" && categorySlug
            ? await updateManageCategory(token, categorySlug, fields)
            : await createManageCategory(token, fields);
      }
      setCategorySlug(saved.slug);
      setSlug(saved.slug);
      setImageUrl(saved.image_url);
      setImageFile(null);
      setMessage(fa.manage.forms.saveSuccess);
      setMessageTone("success");
      void revalidateCategoryCaches(token);
      if (mode === "create") {
        router.replace(routes.manageCategoryEdit(saved.slug));
      }
    } catch (err) {
      setMessage(err instanceof Error ? err.message : fa.manage.forms.saveError);
      setMessageTone("error");
    } finally {
      setBusy(false);
    }
  }

  const parentOptions = categories
    .filter((item) => item.slug !== categorySlug)
    .map((item) => ({ value: String(item.id), label: item.name }));

  if (loading) {
    return (
      <SuperuserGuard>
        <p className="p-8 text-center text-muted-foreground">{fa.common.loading}</p>
      </SuperuserGuard>
    );
  }

  return (
    <SuperuserGuard>
      <ManageLayout title={title} subtitle={fa.manage.newCategoryDesc}>
        <form onSubmit={handleSubmit} className="space-y-6">
          <ManageFormSection title={fa.manage.forms.basicInfo}>
            <ManageTextInput id="category-name" label={fa.manage.forms.title} value={name} onChange={setName} required />
            <ManageTextInput
              id="category-slug"
              label={fa.manage.forms.slug}
              value={slug}
              onChange={setSlug}
              hint={fa.manage.forms.slugHint}
              dir="ltr"
            />
            <ManageTextarea
              id="category-description"
              label={fa.manage.forms.shortDescription}
              value={description}
              onChange={setDescription}
              rows={3}
            />
            <ManageSelect
              id="category-parent"
              label={fa.manage.forms.parentCategory}
              value={parentId}
              onChange={setParentId}
              options={parentOptions}
              placeholder={fa.manage.forms.noParent}
            />
            <ManageNumberInput
              id="category-order"
              label={fa.manage.forms.order}
              value={order}
              onChange={setOrder}
              min={0}
            />
            <ManageFileInput
              id="category-image"
              label={fa.manage.forms.thumbnail}
              accept="image/*"
              onChange={setImageFile}
            />
            {imageUrl && !imageFile ? (
              <p className="text-xs text-muted-foreground" dir="ltr">
                {imageUrl}
              </p>
            ) : null}
            <ManageCheckbox
              id="category-active"
              label={fa.manage.forms.isActive}
              checked={isActive}
              onChange={setIsActive}
            />
          </ManageFormSection>
          <ManageFormActions
            busy={busy}
            message={message}
            messageTone={messageTone}
            cancelHref={
              mode === "edit" && (categorySlug || slugParam)
                ? manageCancelRoute("category", categorySlug || slugParam)
                : routes.manage
            }
          />
        </form>
      </ManageLayout>
    </SuperuserGuard>
  );
}
