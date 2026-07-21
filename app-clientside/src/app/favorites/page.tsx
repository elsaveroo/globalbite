"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Heart } from "lucide-react";
import { getMenus } from "@/lib/api/services";
import { usePreferences } from "@/lib/store/preferences-store";
import { FoodCard } from "@/components/food/food-card";
import { EmptyState, ErrorState, FoodGridSkeleton } from "@/components/ui/states";

export default function FavoritesPage() {
  const favorites = usePreferences((s) => s.favoriteFoods);

  const menus = useQuery({
    queryKey: ["all-menus"],
    queryFn: () => getMenus(),
    staleTime: 5 * 60_000,
  });

  const favMenus = (menus.data ?? []).filter((m) => favorites.includes(m.menu_name));
  const unmatched = favorites.filter((f) => !favMenus.some((m) => m.menu_name === f));

  return (
    <div className="container-page py-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="eyebrow">Favorites</span>
          <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">Dishes you love</h1>
          <p className="mt-2 max-w-lg text-muted">
            Your saved dishes shape what we recommend for you — the more you save,
            the better your suggestions get.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full bg-saffron-soft px-4 py-2 text-sm font-semibold text-saffron-deep">
          <Heart className="h-4 w-4 fill-saffron-deep" /> {favorites.length} saved
        </span>
      </header>

      <section className="mt-8">
        {favorites.length === 0 && (
          <EmptyState
            title="No favorites yet"
            message="Tap the heart on any dish to save it here. Your favorites power your personal recommendations."
            action={<Link href="/explore" className="btn-primary">Explore dishes</Link>}
          />
        )}

        {favorites.length > 0 && menus.isLoading && <FoodGridSkeleton />}
        {favorites.length > 0 && menus.isError && (
          <ErrorState message="We couldn't load your favorites." onRetry={() => menus.refetch()} />
        )}

        {favMenus.length > 0 && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {favMenus.map((m) => <FoodCard key={m.menu_name} menu={m} />)}
          </div>
        )}

        {menus.isSuccess && unmatched.length > 0 && (
          <div className="mt-8">
            <p className="text-sm font-medium text-muted">Also saved</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {unmatched.map((f) => (
                <Link key={f} href={`/food/${encodeURIComponent(f)}`} className="rounded-full border border-line bg-white px-3.5 py-1.5 text-sm hover:border-basil/50">
                  {f}
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
