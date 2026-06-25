"use client";

import { usePathname } from "next/navigation";
import { routes } from "@/lib/constants/routes";
import { BackButton } from "./BackButton";

/** Laptop/desktop back control — sits below the full header, outside the nav stack */
export function DesktopBackBar() {
  const pathname = usePathname();

  if (!pathname || pathname === routes.home) {
    return null;
  }

  return (
    <div className="hidden border-b border-border/60 bg-background lg:block">
      <div className="mx-auto max-w-7xl px-6 py-2 text-left lg:px-8">
        <BackButton variant="content" />
      </div>
    </div>
  );
}
