import InstructorCourseDetailPageClient from "./InstructorCourseDetailPageClient";

type Props = { params: Promise<{ slug: string }> };

export default async function InstructorCourseDetailPage({ params }: Props) {
  const { slug } = await params;
  return <InstructorCourseDetailPageClient slug={slug} />;
}
