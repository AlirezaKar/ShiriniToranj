"use client";

import { CourseShareButton } from "@/components/courses/CourseShareButton";
import { CourseReportModal } from "@/components/courses/watch/CourseReportModal";
import { fa } from "@/lib/i18n/fa";

type Props = {
  courseSlug: string;
  episodeSlug: string;
  episodeTitle: string;
  videoDownloadUrl?: string | null;
  shareUrl: string;
};

export function CourseWatchActions({
  courseSlug,
  episodeSlug,
  episodeTitle,
  videoDownloadUrl,
  shareUrl,
}: Props) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <CourseShareButton url={shareUrl} title={episodeTitle} />
      <CourseReportModal courseSlug={courseSlug} episodeSlug={episodeSlug} />
      {videoDownloadUrl && (
        <a
          href={videoDownloadUrl}
          download
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm hover:bg-muted"
        >
          {fa.courses.downloadVideo}
        </a>
      )}
    </div>
  );
}
