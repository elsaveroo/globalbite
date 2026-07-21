"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/auth-context";
import { usePreferences } from "@/lib/store/preferences-store";
import { Spinner } from "@/components/ui/states";

export function ProtectedRoute({
  children,
  requireOnboarding = true,
}: {
  children: React.ReactNode;
  requireOnboarding?: boolean;
}) {
  const { isAuthenticated, isLoading } = useAuth();
  const onboardingCompletedAt = usePreferences((s) => s.onboardingCompletedAt);
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      router.replace("/login");
    } else if (requireOnboarding && !onboardingCompletedAt) {
      router.replace("/onboarding");
    }
  }, [isAuthenticated, isLoading, onboardingCompletedAt, requireOnboarding, router]);

  if (isLoading || !isAuthenticated || (requireOnboarding && !onboardingCompletedAt)) {
    return (
      <div className="container-page py-24">
        <Spinner label="Getting things ready…" />
      </div>
    );
  }

  return <>{children}</>;
}
