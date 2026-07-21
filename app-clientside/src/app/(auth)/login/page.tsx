"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/lib/auth/auth-context";
import { AuthShell, Field } from "../register/page";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setError(null);
    setBusy(true);
    try {
      await login(email, password);
      router.push("/recommend");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Welcome back" subtitle="Your next favorite dish is waiting.">
      <div className="space-y-4">
        <Field label="Email" type="email" value={email} onChange={setEmail} placeholder="you@example.com" autoComplete="email" />
        <Field label="Password" type="password" value={password} onChange={setPassword} placeholder="Your password" autoComplete="current-password" />
        <div className="text-right">
          <Link href="/forgot-password" className="text-sm font-medium text-basil hover:underline">Forgot password?</Link>
        </div>
        {error && <p role="alert" className="rounded-lg bg-saffron-soft px-3.5 py-2.5 text-sm text-saffron-deep">{error}</p>}
        <button onClick={submit} disabled={busy || !email || !password} className="btn-primary w-full">
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </div>
      <p className="mt-5 text-center text-sm text-muted">
        New to Global Bite? <Link href="/register" className="font-semibold text-basil hover:underline">Create an account</Link>
      </p>
    </AuthShell>
  );
}
