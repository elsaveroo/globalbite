"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { UtensilsCrossed } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-context";

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="container-page grid min-h-[80vh] place-items-center py-12">
      <div className="w-full max-w-md">
        <div className="text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-saffron text-white">
            <UtensilsCrossed className="h-5 w-5" />
          </span>
          <h1 className="mt-4 font-display text-3xl font-semibold">{title}</h1>
          <p className="mt-1.5 text-muted">{subtitle}</p>
        </div>
        <div className="card mt-6 p-6 sm:p-8">{children}</div>
      </div>
    </div>
  );
}

export function Field({
  label, type = "text", value, onChange, placeholder, autoComplete, minLength,
}: {
  label: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  autoComplete?: string;
  minLength?: number;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        minLength={minLength}
        required
        className="field"
      />
    </label>
  );
}

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setError(null);
    setBusy(true);
    try {
      await register(name, email, password);
      router.push("/onboarding");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Create your account" subtitle="Free forever. Your taste profile takes a minute.">
      <div className="space-y-4">
        <Field label="Full name" value={name} onChange={setName} placeholder="Alex Tan" autoComplete="name" />
        <Field label="Email" type="email" value={email} onChange={setEmail} placeholder="you@example.com" autoComplete="email" />
        <Field label="Password" type="password" value={password} onChange={setPassword} placeholder="At least 6 characters" autoComplete="new-password" minLength={6} />
        {error && <p role="alert" className="rounded-lg bg-saffron-soft px-3.5 py-2.5 text-sm text-saffron-deep">{error}</p>}
        <button
          onClick={submit}
          disabled={busy || !name || !email || password.length < 6}
          className="btn-primary w-full"
        >
          {busy ? "Creating account…" : "Create account"}
        </button>
      </div>
      <p className="mt-5 text-center text-sm text-muted">
        Already have an account? <Link href="/login" className="font-semibold text-basil hover:underline">Sign in</Link>
      </p>
    </AuthShell>
  );
}
