"use client";

import Link from "next/link";
import { useState } from "react";
import { AuthShell, Field } from "../register/page";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  return (
    <AuthShell title="Reset your password" subtitle="We'll help you get back to the table.">
      {sent ? (
        <div className="text-center">
          <p className="rounded-lg bg-basil-soft px-4 py-3 text-sm text-basil" role="status">
            If an account exists for <strong>{email}</strong>, password reset instructions are on their way.
          </p>
          <Link href="/login" className="btn-primary mt-5 w-full">Back to sign in</Link>
        </div>
      ) : (
        <div className="space-y-4">
          <Field label="Email" type="email" value={email} onChange={setEmail} placeholder="you@example.com" autoComplete="email" />
          <button onClick={() => email && setSent(true)} disabled={!email} className="btn-primary w-full">
            Send reset instructions
          </button>
          <p className="text-center text-sm text-muted">
            Remembered it? <Link href="/login" className="font-semibold text-basil hover:underline">Sign in</Link>
          </p>
        </div>
      )}
    </AuthShell>
  );
}
