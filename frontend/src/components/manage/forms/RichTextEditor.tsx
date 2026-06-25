"use client";

import dynamic from "next/dynamic";
import { fa } from "@/lib/i18n/fa";

export type RichTextEditorProps = {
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

const RichTextEditorInner = dynamic(
  () => import("./RichTextEditorInner").then((module) => module.RichTextEditorInner),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-[320px] rounded-lg border border-dashed border-border bg-muted/20 px-4 py-8 text-center text-sm text-muted-foreground">
        {fa.manage.forms.editorLoading}
      </div>
    ),
  },
);

export function RichTextEditor(props: RichTextEditorProps) {
  return <RichTextEditorInner {...props} />;
}
