"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { fa } from "@/lib/i18n/fa";
import { routes } from "@/lib/constants/routes";
import { redirectOnce } from "@/lib/utils/navigation";

type Props = {
  children: ReactNode;
  redirectTo?: string;
};

/** Client-side gate — only superusers see children; others are redirected or shown a message. */
export function SuperuserGuard({ children, redirectTo = routes.home }: Props) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const redirectGuard = useRef<string | null>(null);

  useEffect(() => {
    if (loading) return;
    if (!user) return;
    if (!user.is_superuser) {
      redirectOnce(router, redirectTo, pathname, redirectGuard);
    }
  }, [loading, user, router, pathname, redirectTo]);

  if (loading) {
    return <p className="p-8 text-center text-muted-foreground">{fa.common.loading}</p>;
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p className="text-muted-foreground">{fa.manage.loginRequired}</p>
        <Link
          href={`${routes.login}?next=${encodeURIComponent(routes.manage)}`}
          className="mt-4 inline-block text-primary hover:underline"
        >
          {fa.header.loginRegister}
        </Link>
      </div>
    );
  }

  if (!user.is_superuser) {
    return null;
  }

  return <>{children}</>;
}
