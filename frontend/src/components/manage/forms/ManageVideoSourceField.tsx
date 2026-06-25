"use client";

import { useState } from "react";
import { ManageFileInput } from "./ManageFileInput";
import { ManageFormField } from "./ManageFormField";
import { ManageTextInput } from "./ManageTextInput";
import { fa } from "@/lib/i18n/fa";
import { manageInputClass } from "./formStyles";

type Source = "url" | "file";

type Props = {
  id: string;
  videoUrl: string;
  onVideoUrlChange: (url: string) => void;
  onUploadVideo: (file: File) => Promise<string>;
  required?: boolean;
  error?: string;
};

export function ManageVideoSourceField({
  id,
  videoUrl,
  onVideoUrlChange,
  onUploadVideo,
  required,
  error,
}: Props) {
  const [source, setSource] = useState<Source>("url");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  async function handleFile(file: File | null) {
    if (!file) return;
    setUploading(true);
    setUploadError("");
    try {
      const url = await onUploadVideo(file);
      onVideoUrlChange(url);
      setSource("url");
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : fa.common.error);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-4">
      <ManageFormField label={fa.manage.forms.videoSource} htmlFor={`${id}-source`}>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            id={`${id}-source`}
            onClick={() => setSource("url")}
            className={`rounded-lg px-4 py-2 text-sm ${
              source === "url" ? "bg-primary text-primary-foreground" : "border border-border hover:bg-muted"
            }`}
          >
            {fa.manage.forms.videoSourceUrl}
          </button>
          <button
            type="button"
            onClick={() => setSource("file")}
            className={`rounded-lg px-4 py-2 text-sm ${
              source === "file" ? "bg-primary text-primary-foreground" : "border border-border hover:bg-muted"
            }`}
          >
            {fa.manage.forms.videoSourceFile}
          </button>
        </div>
      </ManageFormField>

      {source === "url" ? (
        <ManageTextInput
          id={`${id}-url`}
          label={fa.manage.forms.videoUrl}
          value={videoUrl}
          onChange={onVideoUrlChange}
          hint={fa.manage.forms.videoUrlHint}
          dir="ltr"
          type="url"
          required={required}
          error={error}
        />
      ) : (
        <ManageFileInput
          id={`${id}-file`}
          label={fa.manage.forms.videoUpload}
          accept="video/*"
          hint={uploading ? fa.manage.forms.saving : fa.manage.forms.videoUploadHint}
          error={uploadError || error}
          disabled={uploading}
          onChange={(file) => void handleFile(file)}
        />
      )}

      {videoUrl && source === "file" ? (
        <p className="text-xs text-muted-foreground" dir="ltr">
          {videoUrl}
        </p>
      ) : null}

      {videoUrl && source === "url" ? (
        <div>
          <label className="mb-2 block text-sm font-medium">{fa.manage.forms.videoUrl}</label>
          <input value={videoUrl} readOnly dir="ltr" className={`${manageInputClass} text-xs`} />
        </div>
      ) : null}
    </div>
  );
}
