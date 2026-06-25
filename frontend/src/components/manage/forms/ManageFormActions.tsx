import Link from "next/link";
import { fa } from "@/lib/i18n/fa";
import { routes } from "@/lib/constants/routes";

type Props = {
  submitLabel?: string;
  busy?: boolean;
  disabled?: boolean;
  message?: string;
  messageTone?: "success" | "error" | "info";
  /** Where cancel goes — defaults to the management hub. */
  cancelHref?: string;
};

export function ManageFormActions({
  submitLabel = fa.common.save,
  busy = false,
  disabled = false,
  message,
  messageTone = "info",
  cancelHref = routes.manage,
}: Props) {
  return (
    <div className="flex flex-wrap items-center gap-3 border-t border-border pt-5">
      <button
        type="submit"
        disabled={busy || disabled}
        className="rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {busy ? fa.manage.forms.saving : submitLabel}
      </button>
      <Link
        href={cancelHref}
        className="rounded-lg border border-border px-5 py-2.5 text-sm font-medium transition hover:bg-muted"
      >
        {fa.common.cancel}
      </Link>
      {message ? (
        <p
          className={`text-sm ${
            messageTone === "success"
              ? "text-accent"
              : messageTone === "error"
                ? "text-sale"
                : "text-muted-foreground"
          }`}
        >
          {message}
        </p>
      ) : null}
    </div>
  );
}
