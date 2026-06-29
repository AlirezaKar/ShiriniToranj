import { fa } from "@/lib/i18n/fa";

type Props = {
  studentCount: number;
  courseCount: number;
};

export function InstructorStats({ studentCount, courseCount }: Props) {
  return (
    <div className="flex flex-wrap justify-center gap-6 sm:justify-start">
      <div className="text-center sm:text-start">
        <p className="text-2xl font-bold text-primary">{studentCount.toLocaleString("fa-IR")}</p>
        <p className="text-sm text-muted-foreground">{fa.instructor.students}</p>
      </div>
      <div className="text-center sm:text-start">
        <p className="text-2xl font-bold text-primary">{courseCount.toLocaleString("fa-IR")}</p>
        <p className="text-sm text-muted-foreground">{fa.instructor.courses}</p>
      </div>
    </div>
  );
}
