"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { reportCourse } from "@/lib/api/courses";
import { fa } from "@/lib/i18n/fa";
import { routes } from "@/lib/constants/routes";

const REASONS = ["copyright", "inappropriate", "broken", "other"] as const;

type Props = {
  courseSlug: string;
  episodeSlug?: string;
  className?: string;
};

export function CourseReportModal({ courseSlug, episodeSlug, className = "" }: Props) {
  const { token } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<(typeof REASONS)[number]>("broken");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token) {
      router.push(routes.login);
      return;
    }
    setBusy(true);
    setError("");
    try {
      await reportCourse(token, courseSlug, {
        reason,
        message,
        episode_slug: episodeSlug,
      });
      setNotice(fa.courses.reportSent);
      setMessage("");
      setTimeout(() => {
        setOpen(false);
        setNotice("");
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : fa.common.error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={className}>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm hover:bg-muted"
      >
        {fa.courses.report}
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl border border-border bg-background p-5 shadow-lg">
            <h3 className="text-lg font-bold">{fa.courses.reportTitle}</h3>
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">{fa.courses.reportReason}</label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value as (typeof REASONS)[number])}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
                >
                  {REASONS.map((key) => (
                    <option key={key} value={key}>
                      {fa.courses.reportReasons[key]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">{fa.courses.reportMessage}</label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={3}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
                />
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
              {notice && <p className="text-sm text-primary">{notice}</p>}
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={busy}
                  className="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground hover:bg-primary-dark disabled:opacity-60"
                >
                  {fa.courses.reportSubmit}
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-lg border border-border px-4 py-2 text-sm hover:bg-muted"
                >
                  {fa.common.cancel}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
