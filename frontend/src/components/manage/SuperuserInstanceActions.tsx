"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  deleteManageBlogPost,
  deleteManageCourse,
  deleteManageProduct,
  deleteManageTutorial,
} from "@/lib/api/manage";
import { manageEditRoute, type ManageEntity } from "@/lib/constants/manage";
import { fa } from "@/lib/i18n/fa";
import { routes } from "@/lib/constants/routes";

type Props = {
  entity: ManageEntity;
  slug: string;
  title: string;
};

/** Edit / delete controls shown on detail pages — visible only to superusers. */
export function SuperuserInstanceActions({ entity, slug, title }: Props) {
  const { user, token, loading } = useAuth();
  const router = useRouter();

  if (loading || !user?.is_superuser) {
    return null;
  }

  async function handleDelete() {
    if (!token) return;
    if (!window.confirm(fa.manage.deleteConfirm(title))) return;

    try {
      if (entity === "product") await deleteManageProduct(token, slug);
      else if (entity === "blog") await deleteManageBlogPost(token, slug);
      else if (entity === "course") await deleteManageCourse(token, slug);
      else if (entity === "tutorial") await deleteManageTutorial(token, slug);
      else return;

      const redirect =
        entity === "product"
          ? routes.products
          : entity === "blog"
            ? routes.blog
            : entity === "course"
              ? routes.courses
              : routes.tutorials;
      router.push(redirect);
      router.refresh();
    } catch (err) {
      window.alert(err instanceof Error ? err.message : fa.common.error);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-sm">
      <span className="me-1 text-xs font-medium text-amber-700 dark:text-amber-400">
        {fa.manage.nav}
      </span>
      <Link
        href={manageEditRoute(entity, slug)}
        className="rounded-md bg-primary px-3 py-1.5 font-medium text-primary-foreground transition hover:opacity-90"
      >
        {fa.manage.edit}
      </Link>
      {entity !== "category" ? (
        <button
          type="button"
          onClick={() => void handleDelete()}
          className="rounded-md border border-sale/40 px-3 py-1.5 font-medium text-sale transition hover:bg-sale/10"
        >
          {fa.manage.delete}
        </button>
      ) : null}
    </div>
  );
}
