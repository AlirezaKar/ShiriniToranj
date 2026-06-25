"use client";

import { usePathname, useRouter } from "next/navigation";
import { fa } from "@/lib/i18n/fa";
import { routes } from "@/lib/constants/routes";

type Props = {
  className?: string;
  variant?: "nav" | "content";
};

export function BackButton({ className = "", variant = "nav" }: Props) {
  const router = useRouter();
  const pathname = usePathname();

  if (!pathname || pathname === routes.home) {
    return null;
  }

  function handleBack() {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
      return;
    }
    router.push(routes.home);
  }

  const variantClassName =
    variant === "content"
      ? "text-foreground hover:bg-muted focus-visible:ring-ring"
      : "text-white/95 hover:bg-white/15 focus-visible:ring-white/40";

  return (
    <button
      type="button"
      onClick={handleBack}
      aria-label={fa.common.back}
      className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 ${variantClassName} ${className}`}
    >
      <span aria-hidden className="text-base leading-none">
        ←
      </span>
      <span className="hidden sm:inline">{fa.common.back}</span>
    </button>
  );
}
