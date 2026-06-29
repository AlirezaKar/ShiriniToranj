"use client";

import { useState } from "react";
import { fa } from "@/lib/i18n/fa";

type Props = {
  url?: string;
  title?: string;
  className?: string;
};

export function CourseShareButton({ url, title, className = "" }: Props) {
  const [notice, setNotice] = useState("");

  async function handleShare() {
    const shareUrl = url ?? (typeof window !== "undefined" ? window.location.href : "");
    const shareTitle = title ?? document.title;

    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({ url: shareUrl, title: shareTitle });
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      setNotice(fa.courses.shareCopied);
      setTimeout(() => setNotice(""), 2500);
    } catch {
      setNotice(fa.courses.shareFailed);
      setTimeout(() => setNotice(""), 2500);
    }
  }

  return (
    <div className={className}>
      <button
        type="button"
        onClick={handleShare}
        className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm hover:bg-muted"
      >
        <ShareIcon />
        {fa.courses.share}
      </button>
      {notice && <p className="mt-1 text-xs text-muted-foreground">{notice}</p>}
    </div>
  );
}

function ShareIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
      <polyline points="16 6 12 2 8 6" />
      <line x1="12" y1="2" x2="12" y2="15" />
    </svg>
  );
}
