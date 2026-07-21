"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { TagSelector } from "@/components/food/tag-selector";
import { useAuth } from "@/lib/auth/auth-context";
import { usePreferences } from "@/lib/store/preferences-store";
import { updateUserPreferences } from "@/lib/api/services";
import type { FlavorTag } from "@/lib/types";

export default function ProfilePage() {
  return <ProtectedRoute><ProfileInner /></ProtectedRoute>;
}

function ProfileInner() {
  const router    = useRouter();
  const { user, logout } = useAuth();
  const tasteTags    = usePreferences((s) => s.tasteTags);
  const setTasteTags = usePreferences((s) => s.setTasteTags);
  const resetPrefs   = usePreferences((s) => s.reset);

  const [draft, setDraft] = useState<FlavorTag[]>(tasteTags);
  const [saved, setSaved] = useState(false);
  const [busy,  setBusy]  = useState(false);

  const save = async () => {
    if (draft.length < 3) return;
    setBusy(true);
    try {
      setTasteTags(draft);
      await updateUserPreferences({ taste_tags: draft }).catch(() => {});
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } finally {
      setBusy(false);
    }
  };

  const signOut = () => { logout(); router.push("/"); };

  return (
    <div className="container-page max-w-3xl py-10">
      <header>
        <span className="eyebrow">Profile</span>
        <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">Your account</h1>
      </header>

      <section className="card mt-6 p-6" aria-labelledby="account-heading">
        <h2 id="account-heading" className="font-display text-xl font-semibold">Account</h2>
        <dl className="mt-3 space-y-2 text-sm">
          <div className="flex justify-between gap-4"><dt className="text-muted">Name</dt><dd className="font-medium">{user?.name}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-muted">Email</dt><dd className="font-medium">{user?.email}</dd></div>
        </dl>
      </section>

      <section className="card mt-5 p-6" aria-labelledby="taste-heading">
        <h2 id="taste-heading" className="font-display text-xl font-semibold">Taste profile</h2>
        <p className="mt-1 text-sm text-muted">Keep at least 3 flavors — they drive your AI recommendations.</p>
        <div className="mt-4">
          <TagSelector selected={draft} onChange={setDraft} min={3} />
        </div>
        <div className="mt-5 flex items-center gap-3">
          <button onClick={save} disabled={draft.length < 3 || busy} className="btn-primary">
            {busy ? "Saving…" : "Save changes"}
          </button>
          {saved && <span className="text-sm font-medium text-basil" role="status">Saved ✓</span>}
        </div>
      </section>

      <section className="card mt-5 border-saffron/30 p-6" aria-labelledby="danger-heading">
        <h2 id="danger-heading" className="font-display text-xl font-semibold">Session & data</h2>
        <p className="mt-1 text-sm text-muted">
          Resetting clears your taste profile, favorites, and destination history on this device.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button onClick={signOut} className="btn-secondary">Sign out</button>
          <button
            onClick={() => { resetPrefs(); setDraft([]); }}
            className="btn bg-saffron-soft px-6 py-3 text-saffron-deep hover:bg-saffron/20"
          >
            Reset my data
          </button>
        </div>
      </section>
    </div>
  );
}
