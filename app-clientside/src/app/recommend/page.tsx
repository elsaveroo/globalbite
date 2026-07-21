"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Brain, Heart, Info, Sparkles, TrendingUp } from "lucide-react";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { DestinationSelector } from "@/components/destination/destination-selector";
import { FoodCard } from "@/components/food/food-card";
import { FlavorPill } from "@/components/food/score-badge";
import { EmptyState, ErrorState, FoodGridSkeleton } from "@/components/ui/states";
import { usePreferences } from "@/lib/store/preferences-store";
import { recommendByTags, recommendCrossCity, recommendTop } from "@/lib/api/services";
import type { ApiError } from "@/lib/api/client";
import type { Menu } from "@/lib/types";

export default function RecommendPage() {
  return <ProtectedRoute><RecommendInner /></ProtectedRoute>;
}

function RecommendInner() {
  const tasteTags      = usePreferences((s) => s.tasteTags);
  const favorites      = usePreferences((s) => s.favoriteFoods);
  const destination    = usePreferences((s) => s.destination);
  const setDestination = usePreferences((s) => s.setDestination);

  const city    = destination?.city    ?? "";
  const country = destination?.country ?? "";
  const hasPersonal = favorites.length > 0 || tasteTags.length > 0;
  const mode = favorites.length > 0 ? "cross-city" : "by-tags";

  const personal = useQuery<Menu[], ApiError>({
    queryKey: ["recommend-personal", city, favorites, tasteTags],
    enabled: !!city && hasPersonal,
    queryFn: () =>
      favorites.length > 0
        ? recommendCrossCity({ favorites, country, city })
        : recommendByTags({ tags: tasteTags, country, city }),
  });

  const popular = useQuery<Menu[], ApiError>({
    queryKey: ["recommend-popular", city],
    enabled: !!city,
    queryFn: () => recommendTop({ country, city }),
  });

  return (
    <div className="container-page py-8 sm:py-10">
      <header className="max-w-2xl">
        <span className="eyebrow">For you</span>
        <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
          {city ? `Eating well in ${city}` : "Where to next?"}
        </h1>
        <p className="mt-2 text-muted">
          {city
            ? "Here's what we'd order first — picked for your taste, plus the local classics."
            : "Choose a destination and we'll do the rest."}
        </p>
      </header>

      <div className="card mt-6 p-5 sm:p-6">
        <DestinationSelector
          country={country} city={city}
          onCountry={(c) => setDestination(c ? { country: c, city: "" } : null)}
          onCity={(c) => c && setDestination({ country, city: c })}
        />
      </div>

      {!city && (
        <div className="mt-8">
          <EmptyState title="Pick a destination"
            message="Select a country and city above — your personalized picks will appear right away." />
        </div>
      )}

      {city && (
        <>
          {/* AI method banner */}
          {hasPersonal && (
            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-saffron/30 bg-saffron-soft/40 p-4">
              <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-saffron-soft text-saffron-deep">
                <Info className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                {mode === "cross-city" ? (
                  <>
                    <p className="text-sm font-semibold text-saffron-deep">Cross-city AI active</p>
                    <p className="mt-0.5 text-xs text-muted">
                      The AI averaged your {favorites.length} saved dish{favorites.length > 1 ? "es" : ""} into a
                      taste vector (3,098 TF-IDF features), then found the closest matches here via cosine similarity
                      + Jaccard flavor-tag overlap (65% content · 35% flavor).
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-sm font-semibold text-saffron-deep">Flavor-tag AI active</p>
                    <p className="mt-0.5 text-xs text-muted">
                      Matching dishes using your {tasteTags.length} selected tag{tasteTags.length > 1 ? "s" : ""}
                      {" "}({tasteTags.slice(0, 3).join(", ")}{tasteTags.length > 3 ? "…" : ""}) via
                      Jaccard similarity, weighted with local popularity score.
                    </p>
                  </>
                )}
                <Link href="/ai-insights"
                  className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-saffron-deep hover:underline">
                  How this works →
                </Link>
              </div>
            </div>
          )}

          {/* Recommended for you */}
          {hasPersonal && (
            <section className="mt-10" aria-labelledby="personal-heading">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 id="personal-heading" className="flex items-center gap-2 font-display text-2xl font-semibold">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-saffron-soft text-saffron-deep">
                    {favorites.length > 0 ? <Heart className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
                  </span>
                  Recommended for you
                </h2>
                <p className="text-sm text-muted">
                  {favorites.length > 0
                    ? `AI cross-city match — ${favorites.length} saved dish${favorites.length > 1 ? "es" : ""}`
                    : "AI tag match — your taste preferences"}
                </p>
              </div>
              {tasteTags.length > 0 && favorites.length === 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {tasteTags.map((t) => <FlavorPill key={t} tag={t} />)}
                </div>
              )}
              <div className="mt-5">
                {personal.isLoading && <FoodGridSkeleton count={3} />}
                {personal.isError && <ErrorState message={personal.error.message} onRetry={() => personal.refetch()} />}
                {personal.isSuccess && personal.data.length === 0 && (
                  <EmptyState title="Nothing personal yet for this city"
                    message="Try another destination, or save more favorites to sharpen your profile." />
                )}
                {personal.isSuccess && personal.data.length > 0 && (
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {personal.data.map((m, i) => <FoodCard key={`${m.menu_name}-${i}`} menu={m} />)}
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Most popular */}
          <section className="mt-12" aria-labelledby="popular-heading">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="popular-heading" className="flex items-center gap-2 font-display text-2xl font-semibold">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-basil-soft text-basil">
                  <TrendingUp className="h-4 w-4" />
                </span>
                Most popular in {city}
              </h2>
              <p className="text-sm text-muted">Ranked by rating × log review count</p>
            </div>
            <div className="mt-5">
              {popular.isLoading && <FoodGridSkeleton count={3} />}
              {popular.isError && <ErrorState message={popular.error.message} onRetry={() => popular.refetch()} />}
              {popular.isSuccess && popular.data.length === 0 && (
                <EmptyState title="No dishes found" message="We don't have dishes for this city yet." />
              )}
              {popular.isSuccess && popular.data.length > 0 && (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {popular.data.map((m, i) => <FoodCard key={`${m.menu_name}-${i}`} menu={m} />)}
                </div>
              )}
            </div>
          </section>

          {/* How AI works link */}
          <div className="mt-10 flex justify-center">
            <Link href="/ai-insights"
              className="flex items-center gap-2 rounded-full border border-line bg-white px-5 py-2.5 text-sm font-medium hover:border-basil/50 hover:text-basil">
              <Brain className="h-4 w-4 text-basil" /> How does the AI work?
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
