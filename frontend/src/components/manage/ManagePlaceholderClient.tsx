"use client";

import Link from "next/link";
import { SuperuserGuard } from "@/components/manage/SuperuserGuard";
import { ManageLayout } from "@/components/manage/ManageLayout";
import { fa } from "@/lib/i18n/fa";
import { routes } from "@/lib/constants/routes";

type Props = {
  title: string;
  subtitle?: string;
};

export function ManagePlaceholderClient({ title, subtitle }: Props) {
  return (
    <SuperuserGuard>
      <ManageLayout title={title} subtitle={subtitle}>
        <div className="rounded-xl border border-dashed border-border bg-muted/20 p-8 text-center">
          <p className="text-muted-foreground">{fa.manage.comingSoon}</p>
          <Link
            href={routes.manage}
            className="mt-6 inline-block rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            {fa.manage.backToHub}
          </Link>
        </div>
      </ManageLayout>
    </SuperuserGuard>
  );
}
