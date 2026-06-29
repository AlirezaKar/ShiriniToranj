import { fa } from "@/lib/i18n/fa";

type Props = {
  biography: string;
};

export function InstructorBio({ biography }: Props) {
  if (!biography.trim()) return null;

  return (
    <section className="rounded-xl border border-border bg-muted/20 p-5">
      <h2 className="text-lg font-bold">{fa.instructor.about}</h2>
      <p className="mt-3 whitespace-pre-line text-sm leading-7 text-muted-foreground">{biography}</p>
    </section>
  );
}
