"use client";

import { useState } from "react";
import Link from "next/link";
import { fa } from "@/lib/i18n/fa";
import { routes } from "@/lib/constants/routes";
import type { CourseLesson } from "@/types/api";

type Props = {
  courseSlug: string;
  lessons: CourseLesson[];
};

export function CourseSyllabus({ courseSlug, lessons }: Props) {
  const [openLessons, setOpenLessons] = useState<Record<number, boolean>>(() =>
    Object.fromEntries(lessons.map((lesson, index) => [lesson.id, index === 0])),
  );

  function toggleLesson(id: number) {
    setOpenLessons((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  let episodeOffset = 0;

  return (
    <div className="space-y-3">
      {lessons.map((lesson) => {
        const open = openLessons[lesson.id] ?? true;
        const startIndex = episodeOffset;
        episodeOffset += lesson.episodes.length;

        return (
          <section key={lesson.id} className="overflow-hidden rounded-xl border border-border">
            <button
              type="button"
              onClick={() => toggleLesson(lesson.id)}
              className="flex w-full items-center justify-between gap-3 bg-muted/40 px-4 py-3 text-start"
            >
              <span>
                <span className="block text-sm font-bold">{lesson.title}</span>
                <span className="mt-0.5 block text-xs text-muted-foreground">
                  {lesson.episodes.length} {fa.courses.episodes}
                  {lesson.has_quiz ? ` · ${fa.courses.hasQuiz}` : ""}
                </span>
              </span>
              <span className="text-muted-foreground" aria-hidden>
                {open ? "▾" : "◂"}
              </span>
            </button>
            {open ? (
              <ol className="divide-y divide-border">
                {lesson.episodes.map((episode, index) => {
                  const canOpen = episode.can_watch;
                  const href = routes.courseWatch(courseSlug, episode.slug);
                  const number = startIndex + index + 1;

                  const row = (
                    <div className="flex gap-3 px-4 py-3 text-sm">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold">
                        {number}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-2 font-medium">{episode.title}</span>
                        <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          <span>
                            {episode.duration_minutes} {fa.courses.minutes}
                          </span>
                          {episode.is_preview && (
                            <span className="rounded bg-accent/20 px-1.5 py-0.5 text-accent-foreground">
                              {fa.courses.preview}
                            </span>
                          )}
                          {!canOpen && (
                            <span className="rounded bg-muted px-1.5 py-0.5">{fa.courses.lockedEpisode}</span>
                          )}
                        </span>
                      </span>
                      {!canOpen && <LockIcon />}
                    </div>
                  );

                  return (
                    <li key={episode.id}>
                      {canOpen ? (
                        <Link href={href} className="block transition hover:bg-muted/40">
                          {row}
                        </Link>
                      ) : (
                        <div className="opacity-75">{row}</div>
                      )}
                    </li>
                  );
                })}
              </ol>
            ) : null}
          </section>
        );
      })}
    </div>
  );
}

function LockIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="shrink-0 text-muted-foreground"
      aria-hidden
    >
      <rect x="3" y="11" width="18" height="11" rx="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}
