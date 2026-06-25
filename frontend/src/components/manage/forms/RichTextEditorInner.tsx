"use client";

import { Editor } from "@tinymce/tinymce-react";
import { useEffect, useId, useMemo, useRef } from "react";
import { useTheme } from "@/context/ThemeContext";
import { fa } from "@/lib/i18n/fa";
import { ManageFormField } from "./ManageFormField";

const TINYMCE_PLUGINS = [
  "accordion",
  "advlist",
  "anchor",
  "autolink",
  "autoresize",
  "charmap",
  "code",
  "codesample",
  "directionality",
  "emoticons",
  "fullscreen",
  "help",
  "image",
  "insertdatetime",
  "link",
  "lists",
  "media",
  "nonbreaking",
  "pagebreak",
  "preview",
  "quickbars",
  "searchreplace",
  "table",
  "visualblocks",
  "visualchars",
  "wordcount",
].join(" ");

const TINYMCE_TOOLBAR = [
  "undo redo | blocks fontsize | bold italic underline strikethrough subscript superscript",
  "forecolor backcolor | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent",
  "ltr rtl | link image media table | charmap emoticons codesample | insertdatetime pagebreak",
  "searchreplace visualblocks | removeformat | preview code fullscreen help",
].join(" | ");

type Props = {
  id?: string;
  label: string;
  value: string;
  onChange: (html: string) => void;
  onUploadImage?: (file: File) => Promise<string>;
  required?: boolean;
  hint?: string;
  error?: string;
  disabled?: boolean;
  height?: number;
};

export function RichTextEditorInner({
  id: idProp,
  label,
  value,
  onChange,
  onUploadImage,
  required,
  hint,
  error,
  disabled,
  height = 420,
}: Props) {
  const generatedId = useId();
  const editorId = idProp ?? generatedId;
  const { theme, ready } = useTheme();

  const isDark = ready && theme === "dark";
  const uploadRef = useRef(onUploadImage);
  useEffect(() => {
    uploadRef.current = onUploadImage;
  }, [onUploadImage]);

  const init = useMemo(
    () => ({
      height,
      menubar: "file edit view insert format tools table help",
      menu: {
        file: { title: "File", items: "preview | code" },
        edit: { title: "Edit", items: "undo redo | cut copy paste | selectall | searchreplace" },
        view: { title: "View", items: "visualblocks | fullscreen preview" },
        insert: {
          title: "Insert",
          items: "image link media table charmap emoticons codesample pagebreak insertdatetime",
        },
        format: {
          title: "Format",
          items:
            "bold italic underline strikethrough superscript subscript | blocks fontsize | forecolor backcolor | removeformat",
        },
        tools: { title: "Tools", items: "wordcount code" },
        table: { title: "Table", items: "inserttable | cell row column | tableprops deletetable" },
        help: { title: "Help", items: "help" },
      },
      plugins: TINYMCE_PLUGINS,
      toolbar: TINYMCE_TOOLBAR,
      toolbar_mode: "wrap" as const,
      quickbars_selection_toolbar:
        "bold italic underline | forecolor backcolor | blocks | bullist numlist | link blockquote",
      quickbars_insert_toolbar: "image media table codesample",
      block_formats:
        "Paragraph=p; Heading 2=h2; Heading 3=h3; Heading 4=h4; Blockquote=blockquote; Preformatted=pre",
      fontsize_formats: "12px 14px 16px 18px 20px 24px 28px 32px 36px",
      directionality: "rtl" as const,
      rtl_ui: true,
      branding: false,
      promotion: false,
      statusbar: true,
      resize: true,
      paste_data_images: true,
      image_caption: true,
      image_title: true,
      automatic_uploads: Boolean(onUploadImage),
      file_picker_types: "image media",
      images_upload_handler: onUploadImage
        ? (blobInfo: { blob: () => Blob; filename: () => string }, progress: (percent: number) => void) =>
            new Promise<string>((resolve, reject) => {
              const upload = uploadRef.current;
              if (!upload) {
                reject({ message: fa.manage.forms.imageUploadFailed, remove: true });
                return;
              }
              progress(0);
              const file = new File([blobInfo.blob()], blobInfo.filename(), {
                type: blobInfo.blob().type,
              });
              upload(file)
                .then((url) => {
                  progress(100);
                  resolve(url);
                })
                .catch(() => reject({ message: fa.manage.forms.imageUploadFailed, remove: true }));
            })
        : undefined,
      file_picker_callback: onUploadImage
        ? (callback: (url: string, meta?: { alt?: string }) => void, _value: string, meta: { filetype?: string }) => {
            if (meta.filetype !== "image") return;
            const input = document.createElement("input");
            input.type = "file";
            input.accept = "image/*";
            input.onchange = () => {
              const file = input.files?.[0];
              const upload = uploadRef.current;
              if (!file || !upload) return;
              void upload(file).then((url) => callback(url, { alt: file.name }));
            };
            input.click();
          }
        : undefined,
      skin: isDark ? "oxide-dark" : "oxide",
      content_css: isDark ? "dark" : "default",
      content_style: `
        body {
          font-family: Vazirmatn, Tahoma, Arial, sans-serif;
          font-size: 16px;
          line-height: 1.8;
          color: ${isDark ? "#ededed" : "#1a1a1a"};
          direction: rtl;
        }
        img { max-width: 100%; height: auto; border-radius: 0.75rem; }
        table { border-collapse: collapse; width: 100%; }
        table td, table th { border: 1px solid #ccc; padding: 0.5rem; }
      `,
      placeholder: fa.manage.forms.richTextPlaceholder,
    }),
    [height, isDark, onUploadImage],
  );

  return (
    <ManageFormField label={label} htmlFor={editorId} required={required} hint={hint} error={error}>
      <div
        className={`overflow-hidden rounded-lg border border-border bg-background ${
          disabled ? "pointer-events-none opacity-60" : ""
        }`}
      >
        <Editor
          id={editorId}
          licenseKey="gpl"
          tinymceScriptSrc="/tinymce/tinymce.min.js"
          value={value}
          onEditorChange={(content) => onChange(content)}
          disabled={disabled}
          init={init as Record<string, unknown>}
        />
      </div>
    </ManageFormField>
  );
}
