import { endpoints } from "@/lib/constants/endpoints";

export type PasswordResetChallenge = {
  challenge_id: string;
  email_masked: string;
  expires_in: number;
  debug_code?: string;
  detail?: string;
};

export async function requestPasswordReset(identifier: string): Promise<PasswordResetChallenge> {
  const { apiFetch } = await import("@/lib/api/client");
  return apiFetch<PasswordResetChallenge>(endpoints.authForgotPassword, undefined, {
    method: "POST",
    body: JSON.stringify({ email: identifier }),
    revalidate: false,
  });
}

export async function resetPassword(payload: {
  challenge_id: string;
  code: string;
  new_password: string;
  confirm_password: string;
}): Promise<{ detail: string }> {
  const { apiFetch } = await import("@/lib/api/client");
  return apiFetch<{ detail: string }>(endpoints.authResetPassword, undefined, {
    method: "POST",
    body: JSON.stringify(payload),
    revalidate: false,
  });
}
