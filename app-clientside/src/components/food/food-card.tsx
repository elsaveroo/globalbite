"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Heart, MapPin, Star } from "lucide-react";
import type { Menu } from "@/lib/types";
import { cn, formatPriceRange, formatRating, formatReviews, toNumber } from "@/lib/utils";
import { getMenuDetail } from "@/lib/api/services";
import { usePreferences, useFavoriteToggle } from "@/lib/store/preferences-store";
import { FlavorPill } from "./score-badge";
import { DishImage } from "./dish-image";
import { AIScoreBadge, AIMiniMeter } from "@/components/ai/ai-score-breakdown";

const detailHref = (m: { menu_name: string; city_name?: string }) =>
  `/food/${encodeURIComponent(m.menu_name)}${m.city_name ? `?city=${encodeURIComponent(m.city_name)}` : ""}`;

export function FoodCard({ menu }: { menu: Menu; rank?: number }) {
  const favorites      = usePreferences((s) => s.favoriteFoods);
  const toggleFavorite = useFavoriteToggle();
  const isFav = favorites.includes(menu.menu_name);

  const needsEnrichment =
    !!menu.city_name &&
    (!menu.menu_image_url || menu.menu_avg_rating == null || !menu.flavor_tags?.length || !menu.price_range);

  const enriched = useQuery({
    queryKey: ["menu-detail", menu.menu_name, menu.city_name],
    queryFn: () => getMenuDetail(menu.menu_name, menu.city_name),
    enabled: needsEnrichment,
    staleTime: 10 * 60_000,
  });

  const d = enriched.data;
  const m: Menu = d
    ? {
        ...menu,
        menu_image_url:    menu.menu_image_url    || d.menu_image_url,
        menu_avg_rating:   menu.menu_avg_rating   ?? d.menu_avg_rating,
        menu_review_count: menu.menu_review_count ?? d.menu_review_count,
        flavor_tags:       menu.flavor_tags?.length ? menu.flavor_tags : d.flavor_tags,
      }
    : menu;

  const rating  = toNumber(m.menu_avg_rating);
  const reviews = toNumber(m.menu_review_count);

  const merchantPrices = (d?.merchants ?? []).flatMap((mc) =>
    [toNumber(mc.price_min), toNumber(mc.price_max)].filter((v): v is number => v != null),
  );
  const priceText =
    menu.price_range ??
    (merchantPrices.length > 0
      ? formatPriceRange(Math.min(...merchantPrices), Math.max(...merchantPrices), menu.currency_symbol ?? d?.currency_symbol)
      : null);

  // Detect AI scores & mode
  const aiScore = m.final_score ?? m.similarity_score ?? m.tag_match_score ?? null;
  const mode: "cross-city" | "by-tags" | "top" | "similar" | undefined =
    (m as any).similarity_score != null && m.final_score != null ? "cross-city"
    : m.tag_match_score != null && m.similarity_score == null    ? "by-tags"
    : m.popularity_score != null && !m.final_score               ? "top"
    : (m as any).combined_score != null                          ? "similar"
    : undefined;

  return (
    <article className="card group flex flex-col overflow-hidden transition-shadow hover:shadow-lift">
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden">
        <DishImage
          src={m.menu_image_url}
          alt={m.menu_name}
          name={m.menu_name}
          category={m.menu_category}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* AI badge — only when score exists */}
        {aiScore != null && (
          <div className="absolute left-3 top-3">
            <AIScoreBadge
              finalScore={m.final_score}
              tfidfScore={m.similarity_score ?? (m as any).combined_score}
              tagOverlap={m.tag_match_score ?? (m as any).tag_overlap}
              mode={mode}
            />
          </div>
        )}

        {/* Favorite button */}
        <button
          onClick={(e) => { e.preventDefault(); toggleFavorite(m.menu_name); }}
          aria-label={isFav ? "Remove from favorites" : "Save to favorites"}
          aria-pressed={isFav}
          className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 shadow-soft backdrop-blur transition-transform hover:scale-110"
        >
          <Heart className={cn("h-4 w-4 transition-colors", isFav ? "fill-saffron text-saffron" : "text-ink/60")} />
        </button>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <Link href={detailHref(m)} className="font-display text-lg font-semibold leading-tight hover:text-saffron-deep">
            {m.menu_name}
          </Link>
          {rating != null && (
            <span className="flex shrink-0 items-center gap-1 text-sm font-medium">
              <Star className="h-4 w-4 fill-gold text-gold" />
              {formatRating(rating)}
            </span>
          )}
        </div>

        <p className="mt-1 flex flex-wrap items-center gap-1 text-sm text-muted">
          <MapPin className="h-3.5 w-3.5 text-basil" />
          {m.city_name}, {m.country_name}
          {reviews != null && <><span className="text-line">·</span>{formatReviews(reviews)} reviews</>}
        </p>

        {priceText && <p className="mt-1.5 text-sm font-semibold text-basil">{priceText}</p>}

        <div className="mt-3 flex flex-wrap gap-1.5">
          {m.flavor_tags?.slice(0, 4).map((t) => <FlavorPill key={t} tag={t} />)}
        </div>

        {/* AI mini meter */}
        {aiScore != null && (
          <div className="mt-3">
            <AIMiniMeter score={aiScore} />
          </div>
        )}

        <div className="mt-auto pt-4">
          <Link href={detailHref(m)} className="btn-primary w-full py-2.5 text-sm"
                aria-label={`View details for ${m.menu_name}`}>
            View details <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
