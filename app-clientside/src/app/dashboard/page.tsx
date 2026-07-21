"use client";

import Link from "next/link";
import { ArrowRight, Compass, Heart, MapPin, Sparkles } from "lucide-react";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { useAuth } from "@/lib/auth/auth-context";
import { usePreferences } from "@/lib/store/preferences-store";
import { FlavorPill } from "@/components/food/score-badge";

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardInner />
    </ProtectedRoute>
  );
}

function DashboardInner() {
  const { user } = useAuth();
  const tasteTags = usePreferences((s) => s.tasteTags);
  const favorites = usePreferences((s) => s.favoriteFoods);
  const destination = usePreferences((s) => s.destination);
  const recents = usePreferences((s) => s.recentDestinations);
  const setDestination = usePreferences((s) => s.setDestination);

  const firstName = user?.name?.split(" ")[0] ?? "traveler";

  return (
    <div className="container-page py-10">
      <header>
        <span className="eyebrow">Dashboard</span>
        <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
          Hungry, {firstName}?
        </h1>
        <p className="mt-2 text-muted">
          {destination
            ? `Your current destination is ${destination.city}, ${destination.country}.`
            : "Pick a destination and we'll line up your next great meal."}
        </p>
      </header>

      <div className="mt-8 grid gap-5 lg:grid-cols-3">
        <Link href="/recommend" className="card group p-6 transition-shadow hover:shadow-lift">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-saffron-soft text-saffron-deep"><Sparkles className="h-5 w-5" /></span>
          <h2 className="mt-4 font-display text-xl font-semibold">Recommended for you</h2>
          <p className="mt-1 text-sm text-muted">Dishes picked for your taste at your destination.</p>
          <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-saffron-deep">Open <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" /></span>
        </Link>

        <Link href="/explore" className="card group p-6 transition-shadow hover:shadow-lift">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-basil-soft text-basil"><Compass className="h-5 w-5" /></span>
          <h2 className="mt-4 font-display text-xl font-semibold">Explore destinations</h2>
          <p className="mt-1 text-sm text-muted">Browse countries and cities, and see what locals love.</p>
          <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-basil">Open <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" /></span>
        </Link>

        <Link href="/favorites" className="card group p-6 transition-shadow hover:shadow-lift">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-[#FCE7EF] text-berry"><Heart className="h-5 w-5" /></span>
          <h2 className="mt-4 font-display text-xl font-semibold">Favorites</h2>
          <p className="mt-1 text-sm text-muted">{favorites.length} saved {favorites.length === 1 ? "dish" : "dishes"} shaping your recommendations.</p>
          <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-berry">Open <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" /></span>
        </Link>
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        <section className="card p-6" aria-labelledby="taste-heading">
          <div className="flex items-center justify-between">
            <h2 id="taste-heading" className="font-display text-xl font-semibold">Your taste profile</h2>
            <Link href="/profile" className="text-sm font-semibold text-basil hover:underline">Edit</Link>
          </div>
          {tasteTags.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {tasteTags.map((t) => <FlavorPill key={t} tag={t} />)}
            </div>
          ) : (
            <p className="mt-3 text-sm text-muted">No flavors picked yet — set your profile to unlock personal picks.</p>
          )}
        </section>

        <section className="card p-6" aria-labelledby="recent-heading">
          <h2 id="recent-heading" className="font-display text-xl font-semibold">Recent destinations</h2>
          {recents.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {recents.map((r) => (
                <Link
                  key={`${r.country}-${r.city}`}
                  href="/recommend"
                  onClick={() => setDestination(r)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-3.5 py-1.5 text-sm hover:border-basil/50"
                >
                  <MapPin className="h-3.5 w-3.5 text-saffron" /> {r.city}, {r.country}
                </Link>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-sm text-muted">Cities you visit will appear here for one-tap return trips.</p>
          )}
        </section>
      </div>
    </div>
  );
}
