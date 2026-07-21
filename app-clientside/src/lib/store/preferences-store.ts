"use client";

import { useCallback } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { FlavorTag } from "../types";
import { addFavorite, removeFavorite } from "@/lib/api/services";

export interface Destination { country: string; city: string; }

interface PreferencesState {
  tasteTags: FlavorTag[];
  onboardingCompletedAt: string | null;
  favoriteFoods: string[];
  destination: Destination | null;
  recentDestinations: Destination[];

  setTasteTags: (tags: FlavorTag[]) => void;
  completeOnboarding: (tags: FlavorTag[]) => void;
  toggleFavorite: (name: string) => void;
  setDestination: (d: Destination | null) => void;
  syncFavorites: (names: string[]) => void;
  reset: () => void;
}

// Per-user store — key is scoped to userId so no leaking across accounts
function createUserStore(userId: string) {
  return create<PreferencesState>()(
    persist(
      (set, get) => ({
        tasteTags: [],
        onboardingCompletedAt: null,
        favoriteFoods: [],
        destination: null,
        recentDestinations: [],

        setTasteTags: (tags) => set({ tasteTags: tags }),

        completeOnboarding: (tags) =>
          set({ tasteTags: tags, onboardingCompletedAt: new Date().toISOString() }),

        toggleFavorite: (name) => {
          const fav = get().favoriteFoods;
          set({ favoriteFoods: fav.includes(name) ? fav.filter((f) => f !== name) : [...fav, name] });
        },

        syncFavorites: (names) => set({ favoriteFoods: names }),

        setDestination: (d) => {
          if (d) {
            const existing = get().recentDestinations.filter(
              (x) => !(x.country === d.country && x.city === d.city),
            );
            set({ destination: d, recentDestinations: [d, ...existing].slice(0, 6) });
          } else {
            set({ destination: null });
          }
        },

        reset: () => set({
          tasteTags: [], onboardingCompletedAt: null,
          favoriteFoods: [], destination: null, recentDestinations: [],
        }),
      }),
      // Key scoped to userId — different users have isolated storage
      { name: `global-bite-prefs-${userId}` },
    ),
  );
}

const storeMap = new Map<string, ReturnType<typeof createUserStore>>();

function getStore(userId: string) {
  if (!storeMap.has(userId)) storeMap.set(userId, createUserStore(userId));
  return storeMap.get(userId)!;
}

export function usePreferences<T>(selector: (s: PreferencesState) => T): T {
  const userId =
    typeof window !== "undefined"
      ? (sessionStorage.getItem("global-bite-userid") ?? "guest")
      : "guest";
  return getStore(userId)(selector);
}

// ── Favorite toggling, synced to the server ──────────────────────────────────
// TC-020 fix: the local (Zustand-persisted) favorite list stays the source of
// truth for instant UI feedback, but every add/remove is also pushed to
// /api/user/favorites so favorites survive across devices/sessions. Guests
// (no userId) only get local persistence, since those endpoints require auth.
export function useFavoriteToggle() {
  const userId =
    typeof window !== "undefined"
      ? sessionStorage.getItem("global-bite-userid")
      : null;
  const favorites = usePreferences((s) => s.favoriteFoods);
  const toggleLocal = usePreferences((s) => s.toggleFavorite);

  return useCallback(
    (name: string) => {
      const wasFavorite = favorites.includes(name);
      // Optimistic local update first so the UI feels instant.
      toggleLocal(name);

      if (!userId) return; // not signed in — local-only

      const request = wasFavorite ? removeFavorite(name) : addFavorite(name);
      request.catch((err) => {
        // Roll back the optimistic update if the server call fails.
        toggleLocal(name);
        console.error("Failed to sync favorite to server:", err);
      });
    },
    [favorites, toggleLocal, userId],
  );
}
