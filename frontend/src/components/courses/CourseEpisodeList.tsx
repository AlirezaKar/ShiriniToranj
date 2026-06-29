"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { isEpisodeWatched } from "@/lib/courseProgress";
import { fa } from "@/lib/i18n/fa";
import { routes } from "@/lib/constants/routes";
import type { CourseLesson } from "@/types/api";

type Props = {
  courseSlug: string;
  lessons: CourseLesson[];
  currentEpisodeSlug: string;
};

export function CourseEpisodeList({ courseSlug, lessons, currentEpisodeSlug }: Props) {
  const [, setTick] = useState(0);
  const totalEpisodes = lessons.reduce((sum, lesson) => sum + lesson.episodes.length, 0);

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<{ courseSlug: string }>).detail;
      if (detail.courseSlug === courseSlug) setTick((t) => t + 1);
    };
    window.addEventListener("course-progress-updated", handler);
    return () => window.removeEventListener("course-progress-updated", handler);
  }, [courseSlug]);

  let episodeOffset = 0;

  return (
    <aside className="rounded-xl border border-border bg-muted/30 lg:sticky lg:top-24">
      <div className="border-b border-border px-4 py-3">
        <h2 className="font-bold">{fa.courses.curriculum}</h2>
        <p className="text-xs text-muted-foreground">
          {lessons.length} {fa.courses.lessons} · {totalEpisodes} {fa.courses.episodes}
        </p>
      </div>
      <div className="max-h-[min(32rem,60vh)] overflow-y-auto p-2">
        {lessons.map((lesson) => {
          const startIndex = episodeOffset;
          episodeOffset += lesson.episodes.length;

          return (
            <section key={lesson.id} className="mb-3 last:mb-0">
              <p className="px-2 py-1 text-xs font-semibold text-muted-foreground">{lesson.title}</p>
              <ol>
                {lesson.episodes.map((episode, index) => {
                  const active = episode.slug === currentEpisodeSlug;
                  const watched = isEpisodeWatched(courseSlug, episode.slug);
                  const canOpen = episode.can_watch;

                  const inner = (
                    <div
                      className={`flex gap-3 rounded-lg px-3 py-3 text-sm transition ${
                        active
                          ? "bg-primary/10 font-medium text-primary"
                          : canOpen
                            ? "hover:bg-background"
                            : "opacity-70"
                      }`}
                    >
                      <span className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-background text-xs font-bold shadow-sm">
                        {watched ? "✓" : startIndex + index + 1}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-2 leading-6">{episode.title}</span>
                        <span className="mt-1 block text-xs text-muted-foreground">
                          {episode.duration_minutes} {fa.courses.minutes}
                          {episode.is_preview && ` · ${fa.courses.preview}`}
                          {!canOpen && ` · ${fa.courses.lockedEpisode}`}
                        </span>
                      </span>
                    </div>
                  );

                  return (
                    <li key={episode.id}>
                      {canOpen ? (
                        <Link href={routes.courseWatch(courseSlug, episode.slug)}>{inner}</Link>
                      ) : (
                        inner
                      )}
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>
    </aside>
  );
}
