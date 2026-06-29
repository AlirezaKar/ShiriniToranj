"use client";

import { useState } from "react";
import { BlogArticleBody } from "@/components/blog/BlogArticleBody";
import { CourseSyllabus } from "@/components/courses/intro/CourseSyllabus";
import { CourseReviewsSection } from "@/components/courses/intro/CourseReviewsSection";
import { CourseInstructorCard } from "@/components/courses/intro/CourseInstructorCard";
import { fa } from "@/lib/i18n/fa";
import type { CourseDetail } from "@/types/api";

type Tab = "syllabus" | "description" | "reviews";

type Props = {
  course: CourseDetail;
};

export function CourseIntroTabs({ course }: Props) {
  const [tab, setTab] = useState<Tab>("description");

  const tabs: { id: Tab; label: string }[] = [
    { id: "syllabus", label: fa.courses.tabSyllabus },
    { id: "description", label: fa.courses.tabDescription },
    { id: "reviews", label: fa.courses.tabReviews },
  ];

  return (
    <div>
      <div className="flex flex-wrap gap-2 border-b border-border">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`border-b-2 px-4 py-3 text-sm font-medium transition ${
              tab === t.id
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.label}
            {t.id === "reviews" && course.review_count > 0 && (
              <span className="mr-1 text-xs">({course.review_count})</span>
            )}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === "syllabus" && <CourseSyllabus courseSlug={course.slug} lessons={course.lessons} />}
        {tab === "description" && (
          <div className="space-y-6">
            <BlogArticleBody body={course.description} />
            <CourseInstructorCard course={course} />
          </div>
        )}
        {tab === "reviews" && <CourseReviewsSection course={course} />}
      </div>
    </div>
  );
}
