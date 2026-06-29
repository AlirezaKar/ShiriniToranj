"use client";

import { useAuth } from "@/context/AuthContext";
import { getAdminUrl } from "@/lib/constants/config";
import { fa } from "@/lib/i18n/fa";

type Variant = "navbar" | "mobile";

type Props = {
  variant?: Variant;
};

export function SuperuserNavLink({ variant = "navbar" }: Props) {
  const { user, loading } = useAuth();

  if (loading || !user?.is_superuser) {
    return null;
  }

  const adminUrl = getAdminUrl();

  if (variant === "mobile") {
    return (
      <li>
        <a
          href={adminUrl}
          className="block rounded-lg px-3 py-2.5 text-sm hover:bg-muted"
        >
          {fa.manage.nav}
        </a>
      </li>
    );
  }

  return (
    <li>
      <a
        href={adminUrl}
        className="block rounded px-2 py-1.5 text-sm transition hover:bg-white/10"
      >
        {fa.manage.nav}
      </a>
    </li>
  );
}
