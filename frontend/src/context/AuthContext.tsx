"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

const TOKEN_KEY = "auth_token";

type AuthUser = {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  email?: string | null;
  is_superuser?: boolean;
  phone_number?: string | null;
};

type LoginOtpChallenge = {
  requires_otp: true;
  challenge_id: string;
  phone_masked: string;
  expires_in: number;
  debug_code?: string;
};

type LoginSuccess = {
  token: string;
  user: AuthUser;
};

type LoginResult = LoginSuccess | LoginOtpChallenge;

function isOtpChallenge(data: LoginResult): data is LoginOtpChallenge {
  return "requires_otp" in data && data.requires_otp === true;
}

type AuthContextValue = {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<LoginResult>;
  verifyLoginOtp: (challengeId: string, code: string) => Promise<void>;
  resendLoginOtp: (challengeId: string) => Promise<LoginOtpChallenge>;
  register: (payload: {
    username: string;
    password: string;
    email: string;
    phone_number: string;
    first_name?: string;
    last_name?: string;
  }) => Promise<void>;
  updatePhoneNumber: (phoneNumber: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshMe: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const refreshSeq = useRef(0);

  const applyAuth = useCallback((nextToken: string, nextUser: AuthUser) => {
    localStorage.setItem(TOKEN_KEY, nextToken);
    refreshSeq.current += 1;
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const refreshMe = useCallback(async () => {
    const seq = ++refreshSeq.current;
    const stored = localStorage.getItem(TOKEN_KEY);
    if (!stored) {
      if (seq === refreshSeq.current) {
        setUser(null);
        setToken(null);
      }
      return;
    }

    const tokenAtStart = stored;
    const { apiFetchAuth } = await import("@/lib/api/client");
    try {
      const me = await apiFetchAuth<AuthUser>("/api/auth/me/", tokenAtStart);

      if (seq !== refreshSeq.current) return;
      if (localStorage.getItem(TOKEN_KEY) !== tokenAtStart) return;

      setUser(me);
      setToken(tokenAtStart);
    } catch (err) {
      if (seq !== refreshSeq.current) return;
      if (localStorage.getItem(TOKEN_KEY) !== tokenAtStart) return;

      const status =
        err && typeof err === "object" && "status" in err
          ? Number((err as { status: number }).status)
          : 0;

      if (status === 401) {
        localStorage.removeItem(TOKEN_KEY);
        setUser(null);
        setToken(null);
      }
    }
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem(TOKEN_KEY);
    if (!stored) {
      setUser(null);
      setToken(null);
      setLoading(false);
      return;
    }

    // Keep token in sync immediately so cart/profile requests don't wait on /me/.
    setToken(stored);
    refreshMe().finally(() => setLoading(false));
  }, [refreshMe]);

  const login = useCallback(async (username: string, password: string): Promise<LoginResult> => {
    const { apiFetch } = await import("@/lib/api/client");
    const data = await apiFetch<LoginResult>("/api/auth/login/", undefined, {
      method: "POST",
      body: JSON.stringify({ username, password }),
      revalidate: false,
    });

    if (isOtpChallenge(data)) {
      return data;
    }

    applyAuth(data.token, data.user);
    return data;
  }, [applyAuth]);

  const verifyLoginOtp = useCallback(
    async (challengeId: string, code: string) => {
      const { apiFetch } = await import("@/lib/api/client");
      const data = await apiFetch<LoginSuccess>("/api/auth/verify-otp/", undefined, {
        method: "POST",
        body: JSON.stringify({ challenge_id: challengeId, code }),
        revalidate: false,
      });
      applyAuth(data.token, data.user);
    },
    [applyAuth],
  );

  const resendLoginOtp = useCallback(async (challengeId: string): Promise<LoginOtpChallenge> => {
    const { apiFetch } = await import("@/lib/api/client");
    return apiFetch<LoginOtpChallenge>("/api/auth/resend-otp/", undefined, {
      method: "POST",
      body: JSON.stringify({ challenge_id: challengeId }),
      revalidate: false,
    });
  }, []);

  const register = useCallback(
    async (payload: {
      username: string;
      password: string;
      email: string;
      phone_number: string;
      first_name?: string;
      last_name?: string;
    }) => {
      const { apiFetch } = await import("@/lib/api/client");
      const data = await apiFetch<LoginSuccess>("/api/auth/register/", undefined, {
        method: "POST",
        body: JSON.stringify(payload),
        revalidate: false,
      });
      applyAuth(data.token, data.user);
    },
    [applyAuth],
  );

  const updatePhoneNumber = useCallback(
    async (phoneNumber: string) => {
      const stored = localStorage.getItem(TOKEN_KEY);
      if (!stored) throw new Error("Not authenticated");

      const { apiFetchAuth } = await import("@/lib/api/client");
      const me = await apiFetchAuth<AuthUser>("/api/auth/me/", stored, {
        method: "PATCH",
        body: JSON.stringify({ phone_number: phoneNumber }),
        revalidate: false,
      });
      setUser(me);
    },
    [],
  );

  const logout = useCallback(async () => {
    refreshSeq.current += 1;
    const stored = localStorage.getItem(TOKEN_KEY);
    if (stored) {
      try {
        const { apiFetchAuth } = await import("@/lib/api/client");
        await apiFetchAuth("/api/auth/logout/", stored, { method: "POST" });
      } catch {
        /* ignore */
      }
    }
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
    setToken(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      login,
      verifyLoginOtp,
      resendLoginOtp,
      register,
      updatePhoneNumber,
      logout,
      refreshMe,
    }),
    [
      user,
      token,
      loading,
      login,
      verifyLoginOtp,
      resendLoginOtp,
      register,
      updatePhoneNumber,
      logout,
      refreshMe,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export type { LoginOtpChallenge, LoginResult };
