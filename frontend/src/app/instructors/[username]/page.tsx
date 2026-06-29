import { notFound } from "next/navigation";
import { fetchInstructor } from "@/lib/api/instructors";
import { InstructorBio } from "@/components/instructor/InstructorBio";
import { InstructorCourseGrid } from "@/components/instructor/InstructorCourseGrid";
import { InstructorProfileHero } from "@/components/instructor/InstructorProfileHero";
import { InstructorSocialLinks } from "@/components/instructor/InstructorSocialLinks";
import { InstructorStats } from "@/components/instructor/InstructorStats";

type Props = {
  params: Promise<{ username: string }>;
};

export default async function InstructorPage({ params }: Props) {
  const { username } = await params;

  let instructor;
  try {
    instructor = await fetchInstructor(username);
  } catch {
    notFound();
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <InstructorProfileHero instructor={instructor} />
      <div className="mt-6 space-y-6">
        <InstructorStats studentCount={instructor.student_count} courseCount={instructor.course_count} />
        <InstructorSocialLinks links={instructor.social_links} />
        <InstructorBio biography={instructor.biography} />
        <InstructorCourseGrid courses={instructor.courses ?? []} />
      </div>
    </div>
  );
}
