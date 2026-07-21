"use client";

import {
  createContext, useCallback, useContext,
  useEffect, useMemo, useState,
} from "react";
import type { User } from "../types";

// ─── Constants ────────────────────────────────────────────────────────────────
const TOKEN_KEY  = "global-bite-token";
const USER_KEY   = "global-bite-user";
const USERID_KEY = "global-bite-userid"; // sessionStorage — scopes preferences store

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

// ─── Context types ────────────────────────────────────────────────────────────
interface AuthContextValue {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  register: (name: string, email: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// ─── API helpers ──────────────────────────────────────────────────────────────
async function apiPost(path: string, body: object, token?: string | null) {
  const res = await fetch(`${API}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      (data as { detail?: string }).detail ?? `Request failed (${res.status})`,
    );
  }
  return data;
}

// ─── Provider ─────────────────────────────────────────────────────────────────
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser]     = useState<User | null>(null);
  const [token, setToken]   = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore session from localStorage on mount
  useEffect(() => {
    try {
      const t = localStorage.getItem(TOKEN_KEY);
      const u = localStorage.getItem(USER_KEY);
      if (t && u) {
        const parsed: User = JSON.parse(u);
        setToken(t);
        setUser(parsed);
        sessionStorage.setItem(USERID_KEY, parsed.id);
      }
    } catch {
    } finally {
      setIsLoading(false);
    }
  }, []);

  const persist = useCallback((u: User | null, t: string | null) => {
    setUser(u);
    setToken(t);
    if (u && t) {
      localStorage.setItem(TOKEN_KEY,  t);
      localStorage.setItem(USER_KEY,   JSON.stringify(u));
      sessionStorage.setItem(USERID_KEY, u.id);
    } else {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      sessionStorage.removeItem(USERID_KEY);
    }
  }, []);

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      const data = await apiPost("/api/auth/register", { name, email, password });
      persist(data.user as User, data.token as string);
    },
    [persist],
  );

  const login = useCallback(
    async (email: string, password: string) => {
      const data = await apiPost("/api/auth/login", { email, password });
      persist(data.user as User, data.token as string);
    },
    [persist],
  );

  const logout = useCallback(() => persist(null, null), [persist]);

  const value = useMemo<AuthContextValue>(
    () => ({ user, token, isLoading, isAuthenticated: !!user, register, login, logout }),
    [user, token, isLoading, register, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

// ─── Helper: get token for use in API calls ───────────────────────────────────
export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}
