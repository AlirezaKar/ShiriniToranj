"use client";

import { useId, useRef, useState } from "react";
import { MediaImage } from "@/components/ui/MediaImage";
import { ImageCropModal } from "@/components/instructor/ImageCropModal";
import { fa } from "@/lib/i18n/fa";

type Props = {
  displayName: string;
  username: string;
  avatarUrl: string | null;
  coverUrl: string | null;
  firstName: string;
  lastName: string;
  onNameChange: (firstName: string, lastName: string) => void;
  onAvatarCropped: (file: File) => void;
  onCoverCropped: (file: File) => void;
  avatarBusy?: boolean;
  coverBusy?: boolean;
};

export function InstructorProfileHeader({
  displayName,
  username,
  avatarUrl,
  coverUrl,
  firstName,
  lastName,
  onNameChange,
  onAvatarCropped,
  onCoverCropped,
  avatarBusy = false,
  coverBusy = false,
}: Props) {
  const avatarInputId = useId();
  const coverInputId = useId();
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const [editingName, setEditingName] = useState(false);
  const [draftFirst, setDraftFirst] = useState(firstName);
  const [draftLast, setDraftLast] = useState(lastName);
  const [avatarCropSrc, setAvatarCropSrc] = useState<string | null>(null);
  const [coverCropSrc, setCoverCropSrc] = useState<string | null>(null);
  const [avatarCropOpen, setAvatarCropOpen] = useState(false);
  const [coverCropOpen, setCoverCropOpen] = useState(false);

  function openNameEditor() {
    setDraftFirst(firstName);
    setDraftLast(lastName);
    setEditingName(true);
  }

  function saveName() {
    onNameChange(draftFirst.trim(), draftLast.trim());
    setEditingName(false);
  }

  function openAvatarCrop(file: File | undefined) {
    if (!file) return;
    if (avatarCropSrc) URL.revokeObjectURL(avatarCropSrc);
    setAvatarCropSrc(URL.createObjectURL(file));
    setAvatarCropOpen(true);
    if (avatarInputRef.current) avatarInputRef.current.value = "";
  }

  function openCoverCrop(file: File | undefined) {
    if (!file) return;
    if (coverCropSrc) URL.revokeObjectURL(coverCropSrc);
    setCoverCropSrc(URL.createObjectURL(file));
    setCoverCropOpen(true);
    if (coverInputRef.current) coverInputRef.current.value = "";
  }

  function closeAvatarCrop() {
    setAvatarCropOpen(false);
    if (avatarCropSrc) {
      URL.revokeObjectURL(avatarCropSrc);
      setAvatarCropSrc(null);
    }
  }

  function closeCoverCrop() {
    setCoverCropOpen(false);
    if (coverCropSrc) {
      URL.revokeObjectURL(coverCropSrc);
      setCoverCropSrc(null);
    }
  }

  return (
    <>
      <div className="mb-8 overflow-hidden rounded-xl border border-border bg-background shadow-sm">
        <div className="relative h-36 bg-muted sm:h-44">
          {coverUrl ? (
            <MediaImage src={coverUrl} alt="" fill className="object-cover" sizes="100vw" priority />
          ) : (
            <div className="h-full bg-gradient-to-l from-primary/25 to-accent/15" />
          )}
          {coverBusy ? (
            <div className="absolute inset-0 flex items-center justify-center bg-black/40 text-sm text-white">
              {fa.common.loading}
            </div>
          ) : null}
          <button
            type="button"
            onClick={() => coverInputRef.current?.click()}
            disabled={coverBusy}
            className="absolute end-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background/90 text-foreground shadow-md transition hover:bg-muted disabled:opacity-60"
            aria-label={fa.instructor.editCover}
          >
            <PencilIcon />
          </button>
          <input
            ref={coverInputRef}
            id={coverInputId}
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => openCoverCrop(e.target.files?.[0])}
          />
        </div>

        <div className="flex flex-col items-center px-4 pb-6 pt-0">
          <div className="relative -mt-16 sm:-mt-20">
            <div className="relative h-32 w-32 overflow-hidden rounded-full border-4 border-background bg-muted shadow-md sm:h-36 sm:w-36">
              {avatarUrl ? (
                <MediaImage src={avatarUrl} alt={displayName} fill className="object-cover" sizes="144px" />
              ) : (
                <div className="flex h-full items-center justify-center text-4xl font-bold text-primary">
                  {displayName.charAt(0) || "?"}
                </div>
              )}
              {avatarBusy ? (
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 text-xs text-white">
                  {fa.common.loading}
                </div>
              ) : null}
            </div>

            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              disabled={avatarBusy}
              className="absolute bottom-1 end-1 flex h-9 w-9 items-center justify-center rounded-full border-2 border-background bg-primary text-primary-foreground shadow-md transition hover:bg-primary-dark disabled:opacity-60"
              aria-label={fa.instructor.editAvatar}
            >
              <PencilIcon />
            </button>

            <input
              ref={avatarInputRef}
              id={avatarInputId}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => openAvatarCrop(e.target.files?.[0])}
            />
          </div>

          <div className="mt-4 w-full max-w-md text-center">
            {editingName ? (
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-center">
                <input
                  value={draftFirst}
                  onChange={(e) => setDraftFirst(e.target.value)}
                  placeholder="نام"
                  className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-sm text-foreground sm:max-w-[9rem]"
                />
                <input
                  value={draftLast}
                  onChange={(e) => setDraftLast(e.target.value)}
                  placeholder="نام خانوادگی"
                  className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-sm text-foreground sm:max-w-[9rem]"
                />
                <button
                  type="button"
                  onClick={saveName}
                  className="shrink-0 rounded-lg bg-primary px-3 py-1.5 text-xs text-primary-foreground"
                >
                  {fa.common.save}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingName(false)}
                  className="shrink-0 rounded-lg border border-border px-3 py-1.5 text-xs"
                >
                  {fa.common.cancel}
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2">
                <p className="text-lg font-bold text-foreground">{displayName}</p>
                <button
                  type="button"
                  onClick={openNameEditor}
                  className="rounded-full p-1.5 text-muted-foreground transition hover:bg-muted hover:text-primary"
                  aria-label={fa.instructor.editName}
                >
                  <PencilIcon />
                </button>
              </div>
            )}
            <p className="mt-1 text-sm text-muted-foreground" dir="ltr">
              @{username}
            </p>
          </div>
        </div>
      </div>

      <ImageCropModal
        open={avatarCropOpen}
        imageSrc={avatarCropSrc}
        aspect={1}
        fileName="avatar.jpg"
        title={fa.instructor.cropAvatar}
        onClose={closeAvatarCrop}
        onConfirm={(file) => {
          onAvatarCropped(file);
          closeAvatarCrop();
        }}
      />

      <ImageCropModal
        open={coverCropOpen}
        imageSrc={coverCropSrc}
        aspect={16 / 5}
        fileName="cover.jpg"
        title={fa.instructor.cropCover}
        onClose={closeCoverCrop}
        onConfirm={(file) => {
          onCoverCropped(file);
          closeCoverCrop();
        }}
      />
    </>
  );
}

function PencilIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}
