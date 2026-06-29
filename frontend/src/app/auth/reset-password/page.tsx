import type { Metadata } from "next";
import { Suspense } from "react";
import { fa } from "@/lib/i18n/fa";
import { routes } from "@/lib/constants/routes";
import { privatePageMetadata } from "@/lib/seo/metadata";
import ResetPasswordPageClient from "./ResetPasswordPageClient";

export const metadata: Metadata = privatePageMetadata(
  fa.auth.resetTitle,
  fa.auth.forgotSubtitle,
  routes.resetPassword,
);

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<p className="p-8 text-center text-muted-foreground">{fa.common.loading}</p>}>
      <ResetPasswordPageClient />
    </Suspense>
  );
}
