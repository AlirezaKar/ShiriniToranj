"use client";

import Link from "next/link";
import { SuperuserGuard } from "@/components/manage/SuperuserGuard";
import { ManageLayout } from "@/components/manage/ManageLayout";
import { manageCreateItems, manageUtilityItems } from "@/lib/constants/manage";
import { fa } from "@/lib/i18n/fa";

export function ManageHubClient() {
  return (
    <SuperuserGuard>
      <ManageLayout title={fa.manage.title} subtitle={fa.manage.subtitle}>
        <section>
          <h2 className="text-lg font-bold">{fa.manage.hubTitle}</h2>
          <p className="mt-2 text-sm text-muted-foreground">{fa.manage.hubHint}</p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {manageCreateItems.map((item) => (
              <Link
                key={item.entity}
                href={item.href}
                className="group rounded-xl border border-border bg-background p-5 shadow-sm transition hover:border-primary/40 hover:shadow-md"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-primary-foreground">
                  <PlusIcon />
                </span>
                <h3 className="mt-4 font-semibold">{item.label}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-lg font-bold">{fa.profile.quickLinks}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {manageUtilityItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-xl border border-border bg-muted/30 p-5 transition hover:border-primary/40 hover:bg-muted/50"
              >
                <h3 className="font-semibold">{item.label}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>
              </Link>
            ))}
          </div>
        </section>
      </ManageLayout>
    </SuperuserGuard>
  );
}

function PlusIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}
