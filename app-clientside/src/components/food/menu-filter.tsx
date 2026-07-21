"use client";

import { useEffect, useState } from "react";
import { ChevronDown, SlidersHorizontal, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { apiRequest } from "@/lib/api/client";

// ─── Types ────────────────────────────────────────────────────────────────────
export type PriceTier = "budget" | "mid" | "premium" | "";

export interface FilterState {
  categories: string[];
  priceTier: PriceTier;
}

interface FilterMeta {
  categories: string[];
  category_counts: Record<string, number>;
  price_tiers: Record<string, { label: string; min?: number; max?: number }>;
  currency_symbol: string;
}

const CATEGORY_EMOJI: Record<string, string> = {
  "Main Course": "🍽️",
  "Street Food": "🥡",
  "Dessert":     "🍰",
  "Beverage":    "🥤",
  "Side Dish":   "🥗",
};

const PRICE_TIER_EMOJI: Record<string, string> = {
  budget:  "💰",
  mid:     "💳",
  premium: "💎",
};

// ─── Hook: load filter metadata ───────────────────────────────────────────────
export function useFilterMeta(city: string) {
  const [meta, setMeta]     = useState<FilterMeta | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!city) { setMeta(null); return; }
    setLoading(true);
    apiRequest<FilterMeta>("/api/menus/filter-meta", { params: { city } })
      .then(setMeta)
      .catch(() => setMeta(null))
      .finally(() => setLoading(false));
  }, [city]);

  return { meta, loading };
}

// ─── Main FilterBar component ─────────────────────────────────────────────────
export function MenuFilter({
  city,
  value,
  onChange,
  resultCount,
}: {
  city: string;
  value: FilterState;
  onChange: (f: FilterState) => void;
  resultCount?: number;
}) {
  const { meta, loading } = useFilterMeta(city);
  const [open, setOpen]   = useState(false);

  const activeCount =
    value.categories.length + (value.priceTier ? 1 : 0);

  const toggleCategory = (cat: string) => {
    const next = value.categories.includes(cat)
      ? value.categories.filter((c) => c !== cat)
      : [...value.categories, cat];
    onChange({ ...value, categories: next });
  };

  const setPriceTier = (tier: PriceTier) => {
    onChange({ ...value, priceTier: value.priceTier === tier ? "" : tier });
  };

  const clearAll = () => onChange({ categories: [], priceTier: "" });

  if (!city || (!meta && !loading)) return null;

  return (
    <div className="space-y-3">
      {/* Filter trigger bar */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => setOpen((v) => !v)}
          className={cn(
            "flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
            open || activeCount > 0
              ? "border-basil bg-basil-soft text-basil"
              : "border-line bg-white text-muted hover:border-ink/30 hover:text-ink",
          )}
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filters
          {activeCount > 0 && (
            <span className="grid h-5 w-5 place-items-center rounded-full bg-basil text-[11px] font-bold text-white">
              {activeCount}
            </span>
          )}
          <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")} />
        </button>

        {/* Active filter chips */}
        {value.categories.map((cat) => (
          <span key={cat}
            className="flex items-center gap-1.5 rounded-full bg-basil-soft px-3 py-1.5 text-xs font-semibold text-basil">
            {CATEGORY_EMOJI[cat] ?? "🍴"} {cat}
            <button onClick={() => toggleCategory(cat)} aria-label={`Remove ${cat}`}>
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
        {value.priceTier && meta && (
          <span className="flex items-center gap-1.5 rounded-full bg-saffron-soft px-3 py-1.5 text-xs font-semibold text-saffron-deep">
            {PRICE_TIER_EMOJI[value.priceTier]} {meta.price_tiers[value.priceTier]?.label}
            <button onClick={() => setPriceTier("")} aria-label="Remove price filter">
              <X className="h-3 w-3" />
            </button>
          </span>
        )}
        {activeCount > 0 && (
          <button onClick={clearAll}
            className="text-xs font-medium text-muted underline-offset-2 hover:text-ink hover:underline">
            Clear all
          </button>
        )}

        {resultCount != null && activeCount > 0 && (
          <span className="ml-auto text-sm text-muted">
            {resultCount} {resultCount === 1 ? "dish" : "dishes"} found
          </span>
        )}
      </div>

      {/* Expanded filter panel */}
      {open && (
        <div className="card grid gap-6 p-5 sm:grid-cols-2">

          {/* Category filter */}
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">
              Category
            </p>
            {loading ? (
              <div className="space-y-2">
                {[1,2,3,4,5].map((i) => (
                  <div key={i} className="h-9 animate-pulse rounded-full bg-line" />
                ))}
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {(meta?.categories ?? []).map((cat) => {
                  const active = value.categories.includes(cat);
                  const count  = meta?.category_counts[cat] ?? 0;
                  return (
                    <button key={cat} onClick={() => toggleCategory(cat)}
                      className={cn(
                        "flex items-center gap-1.5 rounded-full border px-3 py-2 text-sm font-medium transition-colors",
                        active
                          ? "border-basil bg-basil-soft text-basil"
                          : "border-line bg-white text-muted hover:border-basil/40 hover:text-basil",
                      )}>
                      <span>{CATEGORY_EMOJI[cat] ?? "🍴"}</span>
                      {cat}
                      <span className={cn(
                        "rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                        active ? "bg-basil/10 text-basil" : "bg-line text-muted",
                      )}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Price tier filter */}
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">
              Price range
            </p>
            {loading ? (
              <div className="space-y-2">
                {[1,2,3].map((i) => (
                  <div key={i} className="h-12 animate-pulse rounded-2xl bg-line" />
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                {(["budget", "mid", "premium"] as PriceTier[]).map((tier) => {
                  const info   = meta?.price_tiers[tier];
                  const active = value.priceTier === tier;
                  if (!info) return null;
                  return (
                    <button key={tier} onClick={() => setPriceTier(tier)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-colors",
                        active
                          ? "border-saffron/50 bg-saffron-soft"
                          : "border-line bg-white hover:border-saffron/30 hover:bg-saffron-soft/30",
                      )}>
                      <span className="text-xl">{PRICE_TIER_EMOJI[tier]}</span>
                      <div>
                        <p className={cn(
                          "text-sm font-semibold",
                          active ? "text-saffron-deep" : "text-ink",
                        )}>
                          {tier === "budget" ? "Budget" : tier === "mid" ? "Mid-range" : "Premium"}
                        </p>
                        <p className="text-xs text-muted">{info.label}</p>
                      </div>
                      {active && (
                        <span className="ml-auto grid h-5 w-5 place-items-center rounded-full bg-saffron text-white">
                          <span className="text-[10px] font-bold">✓</span>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
