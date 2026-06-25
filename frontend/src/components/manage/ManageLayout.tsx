import Link from "next/link";
import type { ReactNode } from "react";
import { fa } from "@/lib/i18n/fa";
import { routes } from "@/lib/constants/routes";

type Props = {
  title: string;
  subtitle?: string;
  children: ReactNode;
};

export function ManageLayout({ title, subtitle, children }: Props) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <nav className="mb-6 text-sm text-muted-foreground">
        <Link href={routes.home} className="hover:text-primary">
          {fa.nav.home}
        </Link>
        {" / "}
        <Link href={routes.manage} className="hover:text-primary">
          {fa.manage.nav}
        </Link>
        {title !== fa.manage.title ? (
          <>
            {" / "}
            <span className="text-foreground">{title}</span>
          </>
        ) : null}
      </nav>

      <div className="mb-8 border-b border-border pb-6">
        <h1 className="text-2xl font-bold text-primary sm:text-3xl">{title}</h1>
        {subtitle ? <p className="mt-2 text-muted-foreground">{subtitle}</p> : null}
      </div>

      {children}
    </div>
  );
}
