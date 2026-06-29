"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { fetchCourse, fetchLessonQuiz } from "@/lib/api/courses";
import { CourseEpisodeList } from "@/components/courses/CourseEpisodeList";
import { CourseMaterials } from "@/components/courses/CourseMaterials";
import { CourseWatchTracker } from "@/components/courses/CourseWatchTracker";
import { VideoPlayer } from "@/components/courses/VideoPlayer";
import { CourseWatchGate } from "@/components/courses/watch/CourseWatchGate";
import { CourseWatchActions } from "@/components/courses/watch/CourseWatchActions";
import { LessonQuizPanel } from "@/components/courses/watch/LessonQuizPanel";
import { fa } from "@/lib/i18n/fa";
import { routes } from "@/lib/constants/routes";
import { flattenCourseEpisodes, normalizeCourseDetail, type CourseDetail, type CourseQuiz } from "@/types/api";

type Props = {
  initialCourse: CourseDetail;
  episodeSlug: string;
  shareUrl: string;
};

export function CourseWatchPageClient({ initialCourse, episodeSlug, shareUrl }: Props) {
  const { token } = useAuth();
  const [course, setCourse] = useState(() => normalizeCourseDetail(initialCourse));
  const [lessonQuiz, setLessonQuiz] = useState<CourseQuiz | null>(null);

  const episodes = useMemo(() => flattenCourseEpisodes(course), [course]);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    fetchCourse(course.slug, token)
      .then((data) => {
        if (!cancelled) setCourse(normalizeCourseDetail(data));
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [token, course.slug]);

  const episode = episodes.find((e) => e.slug === episodeSlug);
  const currentLesson = course.lessons.find((lesson) =>
    lesson.episodes.some((e) => e.slug === episodeSlug),
  );

  useEffect(() => {
    if (!token || !currentLesson?.has_quiz) {
      setLessonQuiz(null);
      return;
    }
    let cancelled = false;
    fetchLessonQuiz(token, course.slug, currentLesson.slug)
      .then((quiz) => {
        if (!cancelled) setLessonQuiz(quiz);
      })
      .catch(() => {
        if (!cancelled) setLessonQuiz(null);
      });
    return () => {
      cancelled = true;
    };
  }, [token, course.slug, currentLesson?.slug, currentLesson?.has_quiz]);

  if (!episode) return null;

  const episodeIndex = episodes.findIndex((e) => e.slug === episodeSlug);

  return (
    <>
      <CourseWatchTracker
        courseSlug={course.slug}
        episodeSlug={episodeSlug}
        episodeCount={episodes.length}
      />

      <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
        <div className="space-y-4 lg:col-span-8">
          {episode.can_watch ? (
            <VideoPlayer url={episode.video_url} title={episode.title} />
          ) : (
            <CourseWatchGate course={course} episode={episode} />
          )}

          <CourseWatchActions
            courseSlug={course.slug}
            episodeSlug={episodeSlug}
            episodeTitle={episode.title}
            videoDownloadUrl={episode.video_download_url}
            shareUrl={shareUrl}
          />

          <div>
            <p className="text-sm text-muted-foreground">
              {currentLesson ? (
                <span className="me-2">{currentLesson.title} ·</span>
              ) : null}
              {fa.courses.session} {episodeIndex + 1} {fa.courses.of} {episodes.length}
            </p>
            <h1 className="mt-1 text-xl font-bold sm:text-2xl">{episode.title}</h1>
            {episode.description && (
              <p className="mt-3 text-sm leading-7 text-muted-foreground">{episode.description}</p>
            )}
          </div>

          <CourseMaterials courseSlug={course.slug} episodeSlug={episodeSlug} />

          <div className="flex flex-wrap gap-3">
            {episodeIndex > 0 && (
              <Link
                href={routes.courseWatch(course.slug, episodes[episodeIndex - 1].slug)}
                className="rounded-lg border border-border px-4 py-2 text-sm hover:bg-muted"
              >
                ← {fa.courses.prevSession}
              </Link>
            )}
            {episodeIndex < episodes.length - 1 && (
              <Link
                href={routes.courseWatch(course.slug, episodes[episodeIndex + 1].slug)}
                className="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground hover:bg-primary-dark"
              >
                {fa.courses.nextSession} →
              </Link>
            )}
          </div>

          {lessonQuiz && currentLesson ? (
            <LessonQuizPanel courseSlug={course.slug} lessonSlug={currentLesson.slug} quiz={lessonQuiz} />
          ) : null}
        </div>

        <div className="lg:col-span-4">
          <CourseEpisodeList
            courseSlug={course.slug}
            lessons={course.lessons}
            currentEpisodeSlug={episodeSlug}
          />
        </div>
      </div>
    </>
  );
}
