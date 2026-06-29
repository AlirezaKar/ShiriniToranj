import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CourseWatchPageClient } from "@/components/courses/watch/CourseWatchPageClient";
import { fa } from "@/lib/i18n/fa";
import { routes } from "@/lib/constants/routes";
import { getCourseBySlug } from "@/lib/api/server-cache";
import { ApiError } from "@/lib/api/client";
import { buildPageMetadata, truncateDescription } from "@/lib/seo/metadata";
import { JsonLd } from "@/lib/seo/JsonLd";
import { breadcrumbSchema, courseEpisodeVideoSchema } from "@/lib/seo/schemas";
import { absoluteUrl } from "@/lib/seo/site";
import {
  findCourseEpisode,
  flattenCourseEpisodes,
  getDefaultWatchEpisodeSlug,
  normalizeCourseDetail,
} from "@/types/api";
import type { Metadata } from "next";

type Props = { params: Promise<{ slug: string; episodeSlug: string }> };

export const revalidate = 120;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, episodeSlug } = await params;

  try {
    const course = normalizeCourseDetail(await getCourseBySlug(slug));
    const episode = findCourseEpisode(course, episodeSlug);
    if (!episode) {
      return buildPageMetadata({
        title: "جلسه یافت نشد",
        description: "این جلسه دوره در شیرینی‌خانه موجود نیست.",
        path: routes.courseWatch(slug, episodeSlug),
        index: false,
      });
    }

    return buildPageMetadata({
      title: `${episode.title} — ${course.title}`,
      description: truncateDescription(episode.description || course.description.replace(/<[^>]+>/g, " ")),
      path: routes.courseWatch(slug, episodeSlug),
      image: course.thumbnail,
    });
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      return buildPageMetadata({
        title: "دوره یافت نشد",
        description: "این دوره در شیرینی‌خانه موجود نیست.",
        path: routes.courseWatch(slug, episodeSlug),
        index: false,
      });
    }
    throw err;
  }
}

export default async function CourseWatchPage({ params }: Props) {
  const { slug, episodeSlug } = await params;

  let course;
  try {
    course = normalizeCourseDetail(await getCourseBySlug(slug));
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound();
    throw err;
  }

  const episodes = flattenCourseEpisodes(course);
  if (episodes.length === 0) {
    redirect(routes.course(slug));
  }

  let episode = findCourseEpisode(course, episodeSlug);
  if (!episode) {
    const fallbackSlug = getDefaultWatchEpisodeSlug(course);
    if (!fallbackSlug) {
      redirect(routes.course(slug));
    }
    redirect(routes.courseWatch(slug, fallbackSlug));
  }

  const shareUrl = absoluteUrl(routes.courseWatch(slug, episode.slug));

  return (
    <>
      <JsonLd
        data={[
          courseEpisodeVideoSchema(course, episode),
          breadcrumbSchema([
            { name: fa.nav.courses, path: routes.courses },
            { name: course.title, path: routes.course(slug) },
            { name: episode.title, path: routes.courseWatch(slug, episode.slug) },
          ]),
        ]}
      />
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <nav className="mb-4 truncate text-sm text-muted-foreground">
          <Link href={routes.courses} className="hover:text-primary">
            {fa.nav.courses}
          </Link>
          {" / "}
          <Link href={routes.course(slug)} className="hover:text-primary">
            {course.title}
          </Link>
          {" / "}
          <span className="text-foreground">{episode.title}</span>
        </nav>

        <CourseWatchPageClient
          initialCourse={course}
          episodeSlug={episode.slug}
          shareUrl={shareUrl}
        />
      </div>
    </>
  );
}
