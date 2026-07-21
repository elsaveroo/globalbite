"use client";

import { useEffect, useRef } from "react";
import { useAuth } from "@/lib/auth/auth-context";
import { usePreferences } from "@/lib/store/preferences-store";
import { getUserFavorites } from "@/lib/api/services";

/**
 * TC-020 fix.
 *
 * Pulls the signed-in user's favorites from the server (/api/user/favorites)
 * and hydrates the local, per-user Zustand store with them. This runs once
 * per login so that favorites saved on another device/session show up here,
 * and so the local store — used everywhere in the UI — always starts in
 * sync with the server instead of only ever being written to it.
 *
 * Mount this once, inside <AuthProvider>, e.g. in components/providers.tsx.
 */
export function FavoritesSync() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const syncFavorites = usePreferences((s) => s.syncFavorites);
  const syncedForUser = useRef<string | null>(null);

  useEffect(() => {
    if (isLoading || !isAuthenticated || !user) return;
    if (syncedForUser.current === user.id) return; // already synced this session

    let cancelled = false;
    getUserFavorites()
      .then((names) => {
        if (!cancelled) {
          syncFavorites(names);
          syncedForUser.current = user.id;
        }
      })
      .catch((err) => {
        console.error("Failed to load favorites from server:", err);
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, isLoading, user, syncFavorites]);

  return null;
}
