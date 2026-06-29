"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { requestPasswordReset, resetPassword } from "@/lib/api/auth";
import { fa } from "@/lib/i18n/fa";
import { routes } from "@/lib/constants/routes";

export default function ResetPasswordPageClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initStarted = useRef(false);

  const challengeId = searchParams.get("challenge") ?? "";
  const identifier = searchParams.get("identifier") ?? "";
  const emailMasked = searchParams.get("email") ?? "";
  const prefilledCode = searchParams.get("code") ?? "";

  const [code, setCode] = useState(prefilledCode);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [preparing, setPreparing] = useState(!challengeId && Boolean(identifier));

  useEffect(() => {
    if (prefilledCode) {
      setCode(prefilledCode);
    }
  }, [prefilledCode]);

  useEffect(() => {
    if (challengeId || !identifier || initStarted.current) return;
    initStarted.current = true;

    let cancelled = false;
    setPreparing(true);
    setError("");

    void (async () => {
      try {
        const result = await requestPasswordReset(identifier);
        if (cancelled) return;

        const params = new URLSearchParams({
          challenge: result.challenge_id,
          identifier,
        });
        if (result.email_masked) {
          params.set("email", result.email_masked);
        }
        if (result.debug_code) {
          params.set("code", result.debug_code);
          setCode(result.debug_code);
        }
        router.replace(`${routes.resetPassword}?${params.toString()}`);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : fa.common.error);
        }
      } finally {
        if (!cancelled) {
          setPreparing(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [challengeId, identifier, router]);

  if (!challengeId && !identifier) {
    return (
      <div className="mx-auto flex min-h-[50vh] max-w-md flex-col justify-center px-4 py-12 text-center">
        <p className="text-sm text-sale">{fa.auth.resetMissingChallenge}</p>
        <Link href={routes.forgotPassword} className="mt-4 text-primary hover:underline">
          {fa.auth.forgotTitle}
        </Link>
      </div>
    );
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy || preparing || !challengeId) return;

    const trimmedCode = code.trim();
    if (!trimmedCode) {
      setError(fa.auth.resetCodeRequired);
      return;
    }
    if (!newPassword) {
      setError(fa.auth.passwordMismatch);
      return;
    }
    if (newPassword !== confirmPassword) {
      setError(fa.auth.passwordMismatch);
      return;
    }

    setBusy(true);
    setError("");
    try {
      await resetPassword({
        challenge_id: challengeId,
        code: trimmedCode,
        new_password: newPassword,
        confirm_password: confirmPassword,
      });
      router.replace(`${routes.login}?reset=success`);
    } catch (err) {
      setError(err instanceof Error ? err.message : fa.common.error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[50vh] max-w-md flex-col justify-center px-4 py-12">
      <h1 className="text-2xl font-bold">{fa.auth.resetTitle}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {emailMasked ? fa.auth.resetSubtitle(emailMasked) : fa.auth.forgotSubtitle}
      </p>

      {preparing ? (
        <p className="mt-4 text-sm text-muted-foreground">{fa.auth.resetPreparing}</p>
      ) : null}

      {prefilledCode ? (
        <p className="mt-3 rounded-lg border border-dashed border-primary/40 bg-primary/5 px-3 py-2 text-sm text-primary">
          {fa.auth.otpDebugHint(prefilledCode)}
        </p>
      ) : null}

      <form onSubmit={handleSubmit} className="mt-8 space-y-4" noValidate>
        <div>
          <label htmlFor="reset-code" className="text-sm font-medium">
            {fa.auth.resetCode}
          </label>
          <input
            id="reset-code"
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            className="mt-1 w-full rounded-lg border border-border px-4 py-2 text-center tracking-[0.4em]"
            dir="ltr"
            disabled={busy || preparing || !challengeId}
          />
        </div>
        <div>
          <label htmlFor="reset-password" className="text-sm font-medium">
            {fa.auth.password}
          </label>
          <input
            id="reset-password"
            name="new_password"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="mt-1 w-full rounded-lg border border-border px-4 py-2"
            autoComplete="new-password"
            disabled={busy || preparing || !challengeId}
          />
        </div>
        <div>
          <label htmlFor="reset-password-confirm" className="text-sm font-medium">
            {fa.auth.passwordConfirm}
          </label>
          <input
            id="reset-password-confirm"
            name="confirm_password"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="mt-1 w-full rounded-lg border border-border px-4 py-2"
            autoComplete="new-password"
            disabled={busy || preparing || !challengeId}
          />
        </div>

        {error ? <p className="text-sm text-sale">{error}</p> : null}

        <button
          type="submit"
          disabled={busy || preparing || !challengeId}
          className="w-full rounded-lg bg-primary py-3 font-medium text-primary-foreground hover:bg-primary-dark disabled:opacity-50"
        >
          {busy ? fa.common.loading : fa.auth.resetSubmit}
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
