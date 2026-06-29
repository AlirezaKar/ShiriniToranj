"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import type { LoginOtpChallenge } from "@/context/AuthContext";
import { fa } from "@/lib/i18n/fa";
import { routes } from "@/lib/constants/routes";
import { redirectOnce, resetRedirectGuard } from "@/lib/utils/navigation";

function safeNextPath(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return routes.profile;
  }
  return value;
}

function isOtpChallenge(
  value: Awaited<ReturnType<ReturnType<typeof useAuth>["login"]>>,
): value is LoginOtpChallenge {
  return "requires_otp" in value && value.requires_otp === true;
}

export default function LoginPageClient() {
  const { login, verifyLoginOtp, resendLoginOtp, user, loading: authLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const nextPath = safeNextPath(searchParams.get("next"));
  const resetSuccess = searchParams.get("reset") === "success";
  const redirectGuard = useRef<string | null>(null);

  const [step, setStep] = useState<"credentials" | "otp">("credentials");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [challenge, setChallenge] = useState<LoginOtpChallenge | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) {
      resetRedirectGuard(redirectGuard);
      return;
    }
    if (authLoading) return;
    redirectOnce(router, nextPath, pathname, redirectGuard);
  }, [authLoading, user, router, pathname, nextPath]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setTimeout(() => setResendCooldown((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [resendCooldown]);

  async function handleCredentialsSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;

    const trimmedUsername = username.trim();
    if (!trimmedUsername || !password) {
      setError("نام کاربری و رمز عبور را وارد کنید.");
      return;
    }

    setBusy(true);
    setError("");
    try {
      const result = await login(trimmedUsername, password);
      if (isOtpChallenge(result)) {
        setChallenge(result);
        setStep("otp");
        setOtp("");
        setResendCooldown(60);
        return;
      }
      router.replace(nextPath);
    } catch (err) {
      setError(err instanceof Error ? err.message : fa.common.error);
    } finally {
      setBusy(false);
    }
  }

  async function handleOtpSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy || !challenge) return;

    const code = otp.trim();
    if (!code) {
      setError(fa.auth.otpRequired);
      return;
    }

    setBusy(true);
    setError("");
    try {
      await verifyLoginOtp(challenge.challenge_id, code);
      router.replace(nextPath);
    } catch (err) {
      setError(err instanceof Error ? err.message : fa.common.error);
    } finally {
      setBusy(false);
    }
  }

  async function handleResend() {
    if (busy || !challenge || resendCooldown > 0) return;

    setBusy(true);
    setError("");
    try {
      const next = await resendLoginOtp(challenge.challenge_id);
      setChallenge(next);
      setOtp("");
      setResendCooldown(60);
    } catch (err) {
      setError(err instanceof Error ? err.message : fa.common.error);
    } finally {
      setBusy(false);
    }
  }

  function handleBackToCredentials() {
    setStep("credentials");
    setChallenge(null);
    setOtp("");
    setError("");
  }

  if (authLoading || user) {
    return <p className="p-8 text-center text-muted-foreground">{fa.common.loading}</p>;
  }

  if (step === "otp" && challenge) {
    return (
      <div className="mx-auto flex min-h-[50vh] max-w-md flex-col justify-center px-4 py-12">
        <h1 className="text-2xl font-bold">{fa.auth.otpTitle}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {fa.auth.otpSubtitle(challenge.phone_masked)}
        </p>

        {challenge.debug_code ? (
          <p className="mt-3 rounded-lg border border-dashed border-primary/40 bg-primary/5 px-3 py-2 text-sm text-primary">
            {fa.auth.otpDebugHint(challenge.debug_code)}
          </p>
        ) : null}

        <form onSubmit={handleOtpSubmit} className="mt-8 space-y-4" noValidate>
          <div>
            <label htmlFor="login-otp" className="text-sm font-medium">
              {fa.auth.otpCode}
            </label>
            <input
              id="login-otp"
              name="otp"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              className="mt-1 w-full rounded-lg border border-border px-4 py-2 text-center tracking-[0.4em]"
              dir="ltr"
              disabled={busy}
            />
          </div>

          {error ? <p className="text-sm text-sale">{error}</p> : null}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-lg bg-primary py-3 font-medium text-primary-foreground hover:bg-primary-dark disabled:opacity-50"
          >
            {busy ? fa.common.loading : fa.auth.otpVerify}
          </button>
        </form>

        <div className="mt-4 flex flex-col gap-3 text-center text-sm">
          <button
            type="button"
            onClick={handleResend}
            disabled={busy || resendCooldown > 0}
            className="text-primary hover:underline disabled:cursor-not-allowed disabled:text-muted-foreground disabled:no-underline"
          >
            {resendCooldown > 0
              ? fa.auth.otpResendWait(resendCooldown)
              : fa.auth.otpResend}
          </button>
          <button
            type="button"
            onClick={handleBackToCredentials}
            className="text-muted-foreground hover:text-foreground"
          >
            {fa.auth.otpBack}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-[50vh] max-w-md flex-col justify-center px-4 py-12">
      <h1 className="text-2xl font-bold">{fa.nav.login}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {fa.auth.loginSubtitle} {fa.auth.demoHint}
      </p>

      {resetSuccess ? (
        <p className="mt-4 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-sm text-primary">
          {fa.auth.resetSuccess}
        </p>
      ) : null}

      <form onSubmit={handleCredentialsSubmit} className="mt-8 space-y-4" noValidate>
        <div>
          <label htmlFor="login-username" className="text-sm font-medium">
            {fa.auth.username}
          </label>
          <input
            id="login-username"
            name="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="mt-1 w-full rounded-lg border border-border px-4 py-2"
            autoComplete="username"
            disabled={busy}
          />
        </div>
        <div>
          <label htmlFor="login-password" className="text-sm font-medium">
            {fa.auth.password}
          </label>
          <input
            id="login-password"
            name="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-lg border border-border px-4 py-2"
            autoComplete="current-password"
            disabled={busy}
          />
          <p className="mt-2 text-left text-sm">
            <Link href={routes.forgotPassword} className="text-primary hover:underline">
              {fa.auth.forgotPassword}
            </Link>
          </p>
        </div>

        {error ? <p className="text-sm text-sale">{error}</p> : null}

        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-lg bg-primary py-3 font-medium text-primary-foreground hover:bg-primary-dark disabled:opacity-50"
        >
          {busy ? fa.common.loading : fa.nav.login}
        </button>
      </form>

      <div className="mt-6 border-t border-border pt-6 text-center">
        <p className="text-sm text-muted-foreground">{fa.auth.noAccount}</p>
        <Link
          href={routes.register}
          className="mt-3 inline-flex w-full items-center justify-center rounded-lg border border-primary py-3 text-sm font-medium text-primary hover:bg-primary/5"
        >
          {fa.nav.register}
        </Link>
      </div>
    </div>
  );
}
