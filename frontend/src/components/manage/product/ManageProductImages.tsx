"use client";

import { useRef, useState } from "react";
import { MediaImage } from "@/components/ui/MediaImage";
import {
  deleteManageProductImage,
  updateManageProductImage,
  uploadManageProductImage,
} from "@/lib/api/manage";
import { fa } from "@/lib/i18n/fa";
import type { ManageProductImage } from "@/types/manage";

type Props = {
  productSlug: string;
  token: string;
  images: ManageProductImage[];
  onChange: (images: ManageProductImage[]) => void;
};

export function ManageProductImages({ productSlug, token, images, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleUpload(file: File) {
    setBusy(true);
    setError("");
    try {
      const created = await uploadManageProductImage(token, productSlug, file, {
        is_main: images.length === 0,
      });
      onChange([...images, created]);
    } catch (err) {
      setError(err instanceof Error ? err.message : fa.common.error);
    } finally {
      setBusy(false);
    }
  }

  async function handleSetMain(imageId: number) {
    setBusy(true);
    setError("");
    try {
      const updated = await updateManageProductImage(token, productSlug, imageId, { is_main: true });
      onChange(
        images.map((image) =>
          image.id === updated.id ? updated : { ...image, is_main: false },
        ),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : fa.common.error);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(imageId: number) {
    if (!window.confirm(fa.manage.delete)) return;
    setBusy(true);
    setError("");
    try {
      await deleteManageProductImage(token, productSlug, imageId);
      onChange(images.filter((image) => image.id !== imageId));
    } catch (err) {
      setError(err instanceof Error ? err.message : fa.common.error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void handleUpload(file);
          event.target.value = "";
        }}
      />

      <button
        type="button"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
        className="rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-muted disabled:opacity-60"
      >
        {fa.manage.forms.addImage}
      </button>

      {images.length > 0 ? (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {images.map((image) => (
            <li key={image.id} className="overflow-hidden rounded-xl border border-border">
              <div className="relative aspect-square bg-muted">
                {image.url ? (
                  <MediaImage src={image.url} alt={image.alt_text ?? ""} fill className="object-cover" />
                ) : null}
                {image.is_main ? (
                  <span className="absolute start-2 top-2 rounded bg-primary px-2 py-0.5 text-xs text-primary-foreground">
                    اصلی
                  </span>
                ) : null}
              </div>
              <div className="flex flex-wrap gap-2 p-2">
                {!image.is_main ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleSetMain(image.id)}
                    className="text-xs text-primary hover:underline"
                  >
                    {fa.manage.forms.setMainImage}
                  </button>
                ) : null}
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleDelete(image.id)}
                  className="text-xs text-sale hover:underline"
                >
                  {fa.manage.forms.removeImage}
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      {error ? <p className="text-sm text-sale">{error}</p> : null}
    </div>
  );
}
