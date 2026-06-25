"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { fa } from "@/lib/i18n/fa";
import { routes } from "@/lib/constants/routes";

type Variant = "navbar" | "mobile";

type Props = {
  variant?: Variant;
};

export function SuperuserNavLink({ variant = "navbar" }: Props) {
  const { user, loading } = useAuth();
  const pathname = usePathname();

  if (loading || !user?.is_superuser) {
    return null;
  }

  const active = pathname.startsWith(routes.manage);

  if (variant === "mobile") {
    return (
      <li>
        <Link
          href={routes.manage}
          className={`block rounded-lg px-3 py-2.5 text-sm ${
            active ? "bg-amber-500/15 font-medium text-amber-700 dark:text-amber-400" : "hover:bg-muted"
          }`}
        >
          {fa.manage.nav}
        </Link>
      </li>
    );
  }

  return (
    <li>
      <Link
        href={routes.manage}
        className={`block rounded px-2 py-1.5 text-sm transition hover:bg-white/10 ${
          active ? "bg-white/15 font-medium" : ""
        }`}
      >
        {fa.manage.nav}
      </Link>
    </li>
  );
}
