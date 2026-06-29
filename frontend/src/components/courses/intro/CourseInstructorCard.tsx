import Link from "next/link";
import { MediaImage } from "@/components/ui/MediaImage";
import { fa } from "@/lib/i18n/fa";
import { routes } from "@/lib/constants/routes";
import type { CourseDetail } from "@/types/api";

type Props = {
  course: CourseDetail;
};

export function CourseInstructorCard({ course }: Props) {
  const instructor = course.instructor;
  if (!instructor?.biography?.trim()) return null;

  const profileHref = routes.instructor(instructor.username);

  return (
    <section className="rounded-xl border border-border bg-muted/20 p-5">
      <h2 className="text-lg font-bold">{fa.courses.aboutInstructor}</h2>
      <Link href={profileHref} className="mt-3 flex items-center gap-3 transition hover:opacity-90">
        {instructor.avatar ? (
          <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border border-border">
            <MediaImage src={instructor.avatar} alt={instructor.display_name} fill className="object-cover" />
          </span>
        ) : (
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary/10 text-lg font-bold text-primary">
            {instructor.display_name.charAt(0)}
          </span>
        )}
        <span>
          <span className="block text-sm font-medium">{instructor.display_name}</span>
          <span className="text-xs text-primary">{fa.instructor.viewProfile}</span>
        </span>
      </Link>
      <p className="mt-3 text-sm leading-7 text-muted-foreground whitespace-pre-line">{instructor.biography}</p>
    </section>
  );
}
