"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { enrollCourse } from "@/lib/api/courses";
import { fa } from "@/lib/i18n/fa";
import { routes } from "@/lib/constants/routes";

type UseCourseEnrollOptions = {
  slug: string;
  onEnrolled?: () => void | Promise<void>;
};

export function useCourseEnroll({ slug, onEnrolled }: UseCourseEnrollOptions) {
  const router = useRouter();
  const { token } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const enroll = useCallback(async () => {
    if (!token) {
      router.push(`${routes.login}?next=${encodeURIComponent(routes.course(slug))}`);
      return;
    }
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const result = await enrollCourse(token, slug);
      if (result.payment_url) {
        window.location.assign(result.payment_url);
        return;
      }
      if (result.enrolled) {
        setNotice(result.detail);
        await onEnrolled?.();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : fa.common.error);
    } finally {
      setBusy(false);
    }
  }, [token, slug, router, onEnrolled]);

  return { enroll, busy, error, notice };
}
