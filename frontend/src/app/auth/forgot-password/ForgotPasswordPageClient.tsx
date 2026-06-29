"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { fa } from "@/lib/i18n/fa";
import { routes } from "@/lib/constants/routes";

export default function ForgotPasswordPageClient() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const trimmed = identifier.trim();
    if (!trimmed) {
      setError(fa.auth.emailRequired);
      return;
    }

    setError("");
    const params = new URLSearchParams({ identifier: trimmed });
    router.push(`${routes.resetPassword}?${params.toString()}`);
  }

  return (
    <div className="mx-auto flex min-h-[50vh] max-w-md flex-col justify-center px-4 py-12">
      <h1 className="text-2xl font-bold">{fa.auth.forgotTitle}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{fa.auth.forgotSubtitle}</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4" noValidate>
        <div>
          <label htmlFor="forgot-identifier" className="text-sm font-medium">
            {fa.auth.email} / {fa.auth.username}
          </label>
          <input
            id="forgot-identifier"
            name="identifier"
            type="text"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            className="mt-1 w-full rounded-lg border border-border px-4 py-2"
            autoComplete="username email"
          />
        </div>

        {error ? <p className="text-sm text-sale">{error}</p> : null}

        <button
          type="submit"
          className="w-full rounded-lg bg-primary py-3 font-medium text-primary-foreground hover:bg-primary-dark"
        >
          {fa.auth.forgotSubmit}
        </button>
      </form>

      <p className="mt-6 text-center text-sm">
        <Link href={routes.login} className="text-primary hover:underline">
          {fa.auth.forgotBackToLogin}
        </Link>
      </p>
    </div>
  );
}
