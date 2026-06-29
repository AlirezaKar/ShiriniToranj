"use client";

import { useCallback, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import "react-easy-crop/react-easy-crop.css";
import { fa } from "@/lib/i18n/fa";
import { cropImageToFile } from "@/lib/utils/cropImage";

type Props = {
  open: boolean;
  imageSrc: string | null;
  aspect?: number;
  fileName?: string;
  title?: string;
  onClose: () => void;
  onConfirm: (file: File) => void;
};

export function ImageCropModal({
  open,
  imageSrc,
  aspect = 1,
  fileName = "avatar.jpg",
  title,
  onClose,
  onConfirm,
}: Props) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedArea, setCroppedArea] = useState<Area | null>(null);
  const [busy, setBusy] = useState(false);

  const onCropComplete = useCallback((_: Area, pixels: Area) => {
    setCroppedArea(pixels);
  }, []);

  async function handleConfirm() {
    if (!imageSrc || !croppedArea) return;
    setBusy(true);
    try {
      const file = await cropImageToFile(imageSrc, croppedArea, fileName);
      onConfirm(file);
      onClose();
    } catch {
      /* caller may show error */
    } finally {
      setBusy(false);
    }
  }

  if (!open || !imageSrc) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-end justify-center bg-black/50 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="crop-modal-title"
    >
      <div className="flex w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-2xl">
        <div className="border-b border-border px-5 py-4">
          <h2 id="crop-modal-title" className="font-bold">
            {title ?? fa.instructor.cropImage}
          </h2>
        </div>

        <div className="relative h-72 bg-muted">
          <Cropper
            image={imageSrc}
            crop={crop}
            zoom={zoom}
            aspect={aspect}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={onCropComplete}
          />
        </div>

        <div className="space-y-2 px-5 py-4">
          <label className="flex items-center gap-3 text-sm">
            <span className="shrink-0 text-muted-foreground">{fa.instructor.cropZoom}</span>
            <input
              type="range"
              min={1}
              max={3}
              step={0.05}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="w-full"
            />
          </label>
        </div>

        <div className="flex gap-2 border-t border-border px-5 py-4">
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleConfirm()}
            className="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-60"
          >
            {busy ? fa.common.loading : fa.instructor.cropConfirm}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-border px-4 py-2 text-sm hover:bg-muted"
          >
            {fa.common.cancel}
          </button>
        </div>
      </div>
    </div>
  );
}
