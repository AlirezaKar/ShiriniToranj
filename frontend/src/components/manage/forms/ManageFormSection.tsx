import type { ReactNode } from "react";

type Props = {
  title: string;
  description?: string;
  children: ReactNode;
};

export function ManageFormSection({ title, description, children }: Props) {
  return (
    <section className="rounded-xl border border-border bg-background p-5 shadow-sm sm:p-6">
      <div className="mb-5 border-b border-border pb-4">
        <h2 className="text-lg font-bold text-primary">{title}</h2>
        {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
      </div>
      <div className="space-y-5">{children}</div>
    </section>
  );
}
