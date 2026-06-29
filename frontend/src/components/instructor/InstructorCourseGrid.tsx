import { CourseCard } from "@/components/courses/CourseCard";
import { fa } from "@/lib/i18n/fa";
import type { CourseListItem } from "@/types/api";

type Props = {
  courses: CourseListItem[];
};

export function InstructorCourseGrid({ courses }: Props) {
  if (courses.length === 0) {
    return <p className="text-center text-muted-foreground">{fa.instructor.noCourses}</p>;
  }

  return (
    <section>
      <h2 className="mb-6 text-xl font-bold">{fa.instructor.coursesByInstructor}</h2>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((course) => (
          <CourseCard key={course.id} course={course} showCta />
        ))}
      </div>
    </section>
  );
}
