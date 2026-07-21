"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { UtensilsCrossed } from "lucide-react";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { TagSelector } from "@/components/food/tag-selector";
import { usePreferences } from "@/lib/store/preferences-store";
import { updateUserPreferences } from "@/lib/api/services";
import type { FlavorTag } from "@/lib/types";

const MIN_TAGS = 3;

export default function OnboardingPage() {
  return (
    <ProtectedRoute requireOnboarding={false}>
      <OnboardingInner />
    </ProtectedRoute>
  );
}

function OnboardingInner() {
  const router              = useRouter();
  const completeOnboarding  = usePreferences((s) => s.completeOnboarding);
  const [selected, setSelected] = useState<FlavorTag[]>([]);
  const [busy, setBusy]     = useState(false);

  const finish = async () => {
    if (selected.length < MIN_TAGS) return;
    setBusy(true);
    try {
      // Save locally first (instant UI response)
      completeOnboarding(selected);
      // Sync to backend (best-effort — don't block navigation on failure)
      await updateUserPreferences({ taste_tags: selected, onboarding_completed: true }).catch(() => {});
      router.push("/recommend");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container-page flex min-h-[80vh] flex-col items-center justify-center py-12">
      <div className="w-full max-w-2xl text-center">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-saffron text-white">
          <UtensilsCrossed className="h-5 w-5" />
        </span>
        <h1 className="mt-5 font-display text-3xl font-semibold sm:text-4xl">
          What makes your mouth water?
        </h1>
        <p className="mt-2 text-muted">
          Pick at least {MIN_TAGS} flavors you love. We'll use them to find dishes
          that taste like they were made for you.
        </p>

        <div className="card mt-8 p-6 text-left sm:p-8">
          <TagSelector selected={selected} onChange={setSelected} min={MIN_TAGS} />
        </div>

        <button
          onClick={finish}
          disabled={selected.length < MIN_TAGS || busy}
          className="btn-primary mt-6 w-full sm:w-auto sm:px-12"
        >
          {busy ? "Saving…" : "Start discovering"}
        </button>
      </div>
    </div>
  );
}
