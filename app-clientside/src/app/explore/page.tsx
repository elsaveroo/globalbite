"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Compass } from "lucide-react";
import { FoodCard } from "@/components/food/food-card";
import { MenuFilter, type FilterState } from "@/components/food/menu-filter";
import { DestinationSelector } from "@/components/destination/destination-selector";
import { EmptyState, ErrorState, FoodGridSkeleton } from "@/components/ui/states";
import { usePreferences } from "@/lib/store/preferences-store";
import { getFilteredMenus } from "@/lib/api/services";
import type { Menu } from "@/lib/types";

const DEFAULT_FILTER: FilterState = { categories: [], priceTier: "" };

export default function ExplorePage() {
  const destination    = usePreferences((s) => s.destination);
  const setDestination = usePreferences((s) => s.setDestination);

  const city    = destination?.city    ?? "";
  const country = destination?.country ?? "";

  const [filter, setFilter] = useState<FilterState>(DEFAULT_FILTER);

  const { data, isLoading, isError, error, refetch } = useQuery<Menu[]>({
    queryKey: ["explore", city, filter],
    enabled: !!city,
    queryFn: () =>
      getFilteredMenus({
        city,
        categories: filter.categories.length ? filter.categories : undefined,
        priceTier:  filter.priceTier || undefined,
        n: 30,
      }),
  });

  const hasFilter = filter.categories.length > 0 || !!filter.priceTier;

  return (
    <div className="container-page py-8 sm:py-10">

      {/* Header */}
      <header className="max-w-2xl">
        <span className="eyebrow">Discover</span>
        <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
          {city ? `Explore food in ${city}` : "Explore dishes"}
        </h1>
        <p className="mt-2 text-muted">
          {city
            ? "Filter by category or price to find exactly what you're craving."
            : "Choose a destination to start browsing."}
        </p>
      </header>

      {/* Destination picker */}
      <div className="card mt-6 p-5 sm:p-6">
        <DestinationSelector
          country={country}
          city={city}
          onCountry={(c) => {
            setDestination(c ? { country: c, city: "" } : null);
            setFilter(DEFAULT_FILTER);
          }}
          onCity={(c) => {
            if (c) { setDestination({ country, city: c }); setFilter(DEFAULT_FILTER); }
          }}
        />
      </div>

      {!city ? (
        <div className="mt-10">
          <EmptyState
            title="Choose a destination"
            message="Select a country and city above to start exploring dishes."
          />
        </div>
      ) : (
        <div className="mt-8 space-y-6">

          {/* Filter bar */}
          <MenuFilter
            city={city}
            value={filter}
            onChange={setFilter}
            resultCount={data?.length}
          />

          {/* Results */}
          {isLoading && <FoodGridSkeleton count={6} />}

          {isError && (
            <ErrorState
              message={error instanceof Error ? error.message : "Failed to load dishes."}
              onRetry={() => refetch()}
            />
          )}

          {!isLoading && !isError && data?.length === 0 && (
            <EmptyState
              title="No dishes match these filters"
              message="Try removing a filter or changing the category."
              action={<button onClick={() => setFilter(DEFAULT_FILTER)} className="btn-secondary text-sm">Clear filters</button>}
            />
          )}

          {!isLoading && !isError && data && data.length > 0 && (
            <>
              <div className="flex items-center justify-between">
                <p className="flex items-center gap-2 text-sm text-muted">
                  <Compass className="h-4 w-4 text-basil" />
                  {hasFilter
                    ? `${data.length} dish${data.length === 1 ? "" : "es"} match your filters`
                    : `${data.length} dishes in ${city}`}
                </p>
                <p className="text-xs text-muted">Sorted by popularity</p>
              </div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {data.map((m, i) => (
                  <FoodCard key={`${m.menu_name}-${i}`} menu={m} />
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
