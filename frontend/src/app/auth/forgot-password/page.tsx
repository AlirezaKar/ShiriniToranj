import type { Metadata } from "next";
import { fa } from "@/lib/i18n/fa";
import { routes } from "@/lib/constants/routes";
import { privatePageMetadata } from "@/lib/seo/metadata";
import ForgotPasswordPageClient from "./ForgotPasswordPageClient";

export const metadata: Metadata = privatePageMetadata(
  fa.auth.forgotTitle,
  fa.auth.forgotSubtitle,
  routes.forgotPassword,
);

export default function ForgotPasswordPage() {
  return <ForgotPasswordPageClient />;
}
