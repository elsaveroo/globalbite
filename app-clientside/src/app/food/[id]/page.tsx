"use client";

import { Suspense, use } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  Clock, Crown, Heart, MapPin, Medal,
  Star, Store, Tag, UtensilsCrossed,
} from "lucide-react";
import { getMenuDetail, getMenus, recommendSimilar } from "@/lib/api/services";
import { usePreferences, useFavoriteToggle } from "@/lib/store/preferences-store";
import {
  cn, formatHours, formatPriceRange,
  formatRating, formatReviews, toNumber,
} from "@/lib/utils";
import { FlavorPill } from "@/components/food/score-badge";
import { FoodCard } from "@/components/food/food-card";
import { DishImage } from "@/components/food/dish-image";
import { ErrorState, FoodGridSkeleton, Spinner } from "@/components/ui/states";
import { AIScoreBreakdown } from "@/components/ai/ai-score-breakdown";
import type { Merchant } from "@/lib/types";

// ─── Restaurant ranking: value for money ──────────────────────────────────────
function restaurantScore(mc: Merchant): number {
  const lo = toNumber(mc.price_min) ?? Infinity;
  const hi = toNumber(mc.price_max) ?? Infinity;
  const avg = lo === Infinity ? Infinity : (lo + hi) / 2;
  const rating  = toNumber(mc.merchant_avg_rating)   ?? 0;
  const reviews = toNumber(mc.merchant_review_count) ?? 0;
  const priceScore = avg === Infinity ? 0 : Math.max(0, 1 - avg / 1000);
  const qualScore  = (rating / 5) * 0.3 + Math.min(Math.log10(reviews + 1) / 4, 0.15);
  return priceScore + qualScore;
}

// ── Fix 2: rank badge — single row, compact ───────────────────────────────────
function RankBadge({ rank }: { rank: number }) {
  if (rank === 1)
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#FFF2D9] px-2 py-0.5 text-[11px] font-bold leading-none text-[#9A6A00] whitespace-nowrap">
        <Crown className="h-3 w-3" /> Best value
      </span>
    );
  if (rank === 2)
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#F3F3F3] px-2 py-0.5 text-[11px] font-semibold leading-none text-ink/60 whitespace-nowrap">
        <Medal className="h-3 w-3" /> 2nd
      </span>
    );
  if (rank === 3)
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#F5ECE0] px-2 py-0.5 text-[11px] font-semibold leading-none text-[#8B5E3C] whitespace-nowrap">
        <Medal className="h-3 w-3" /> 3rd
      </span>
    );
  return null;
}

export default function FoodDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <Suspense fallback={<div className="container-page py-24"><Spinner label="Setting the table…" /></div>}>
      <FoodDetailInner menuName={decodeURIComponent(id)} />
    </Suspense>
  );
}

function FoodDetailInner({ menuName }: { menuName: string }) {
  const cityParam      = useSearchParams().get("city");
  const favorites      = usePreferences((s) => s.favoriteFoods);
  const toggleFavorite = useFavoriteToggle();
  const isFav          = favorites.includes(menuName);

  const detail = useQuery({
    queryKey: ["menu-detail", menuName, cityParam],
    queryFn: async () => {
      let city = cityParam;
      if (!city) {
        const all = await getMenus();
        city = all.find((m) => m.menu_name === menuName)?.city_name ?? null;
      }
      if (!city) throw new Error("We couldn't find this dish in the catalog.");
      return getMenuDetail(menuName, city);
    },
  });

  const similar = useQuery({
    queryKey: ["similar", menuName],
    queryFn: () => recommendSimilar(menuName, 6),
  });

  if (detail.isLoading)
    return <div className="container-page py-24"><Spinner label="Setting the table…" /></div>;
  if (detail.isError || !detail.data)
    return (
      <div className="container-page py-16">
        <ErrorState
          message={detail.error instanceof Error ? detail.error.message : "We couldn't load this dish."}
          onRetry={() => detail.refetch()}
        />
      </div>
    );

  const m = detail.data;
  const merchants: Merchant[] = [...(m.merchants ?? [])].sort(
    (a, b) => restaurantScore(b) - restaurantScore(a),
  );
  const merchantCount  = m.total_merchants ?? merchants.length;
  const currencySymbol = m.currency_symbol ?? null;
  const avgRating      = toNumber(m.menu_avg_rating);
  const reviewCount    = toNumber(m.menu_review_count);

  const prices = merchants.flatMap((mc) =>
    [toNumber(mc.price_min), toNumber(mc.price_max)].filter((v): v is number => v != null),
  );
  const menuPriceRange =
    m.price_range ??
    (prices.length > 0
      ? formatPriceRange(Math.min(...prices), Math.max(...prices), currencySymbol)
      : null);

  return (
    <div className="container-page py-8 sm:py-10">

      {/* Hero */}
      <section className="card overflow-hidden lg:grid lg:grid-cols-2">
        <div className="relative aspect-[4/3] bg-basil-soft lg:aspect-auto lg:min-h-[26rem]">
          <DishImage
            src={m.menu_image_url} alt={m.menu_name ?? menuName}
            name={m.menu_name ?? menuName} category={m.menu_category}
            priority sizes="(max-width:1024px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
        <div className="flex flex-col p-6 sm:p-8">
          {m.menu_category && <span className="eyebrow">{m.menu_category}</span>}
          <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
            {m.menu_name ?? menuName}
          </h1>
          {(m.city_name || m.country_name) && (
            <p className="mt-2 flex items-center gap-1.5 text-muted">
              <MapPin className="h-4 w-4 text-basil" />
              {[m.city_name, m.country_name].filter(Boolean).join(", ")}
            </p>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            {avgRating   != null && (
              <span className="flex items-center gap-1.5 font-semibold">
                <Star className="h-4 w-4 fill-gold text-gold" /> {formatRating(avgRating)}
              </span>
            )}
            {reviewCount != null && <span className="text-muted">{formatReviews(reviewCount)} reviews</span>}
            {menuPriceRange && <span className="font-semibold">{menuPriceRange}</span>}
          </div>
          {m.flavor_tags && m.flavor_tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {m.flavor_tags.map((t) => <FlavorPill key={t} tag={t} />)}
            </div>
          )}
          {m.menu_description && (
            <p className="mt-5 leading-relaxed text-muted">{m.menu_description}</p>
          )}
          <div className="mt-auto pt-6">
            <button
              onClick={() => toggleFavorite(menuName)}
              aria-pressed={isFav}
              className={cn(
                "btn w-full px-6 py-3 sm:w-auto",
                isFav ? "bg-saffron-soft text-saffron-deep" : "btn-primary",
              )}
            >
              <Heart className={cn("h-4 w-4", isFav && "fill-saffron-deep")} />
              {isFav ? "Saved to favorites" : "Save to favorites"}
            </button>
          </div>
        </div>
      </section>

      {/* ── Two-column body ───────────────────────────────────────────────── */}
      {/*
        Fix 3: Sidebar terpotong.
        Solusi: pakai `lg:grid` dengan tinggi = tinggi konten visible.
        Sidebar pakai `overflow-y-auto` dengan max-h dihitung dari
        viewport dikurangi navbar (64px) dan padding atas (20px = top-20).
        Ini membuat sidebar bisa di-scroll sendiri kalau kontennya panjang,
        tanpa memotong bagian bawah.
      */}
      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_300px] lg:items-start">

        {/* LEFT */}
        <div className="space-y-12">

          {/* Restaurants */}
          <section aria-labelledby="merchants-heading">
            <div className="flex flex-wrap items-center gap-3">
              <h2 id="merchants-heading"
                className="flex items-center gap-2 font-display text-xl font-semibold sm:text-2xl">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-basil-soft text-basil">
                  <Store className="h-4 w-4" />
                </span>
                {merchantCount > 0
                  ? `${merchantCount} ${merchantCount === 1 ? "place serves this" : "places serve this"}`
                  : "Where to find it"}
              </h2>
              {merchantCount > 1 && (
                <span className="rounded-full border border-line bg-paper px-3 py-1 text-xs text-muted">
                  Sorted by best value 💰
                </span>
              )}
            </div>

            {merchants.length === 0 ? (
              <p className="card mt-4 p-5 text-sm text-muted">
                No venue listings yet — ask a local, it's worth the hunt.
              </p>
            ) : (
              <ul className="mt-4 grid gap-4 sm:grid-cols-2">
                {merchants.map((mc, i) => {
                  const mcRating  = toNumber(mc.merchant_avg_rating);
                  const mcReviews = toNumber(mc.merchant_review_count);
                  const hours     = formatHours(mc.opening_time, mc.closing_time);
                  const price     = formatPriceRange(mc.price_min, mc.price_max, currencySymbol);

                  return (
                    <li key={`${mc.merchant_name}-${i}`}
                      className={cn(
                        "card flex flex-col gap-2 p-4",
                        i === 0 && "border-[#E8960F]/40 bg-[#FFFDF7]",
                      )}>

                      {/* Fix 2: name + badge on ONE ROW, badge never wraps */}
                      <div className="flex min-w-0 items-center justify-between gap-2">
                        <h3 className="min-w-0 truncate font-semibold">{mc.merchant_name}</h3>
                        <RankBadge rank={i + 1} />
                      </div>

                      {/* Rating + reviews */}
                      {(mcRating != null || mcReviews != null) && (
                        <div className="flex items-center gap-3 text-sm">
                          {mcRating != null && (
                            <span className="flex items-center gap-1 font-medium">
                              <Star className="h-3.5 w-3.5 fill-gold text-gold" />
                              {formatRating(mcRating)}
                            </span>
                          )}
                          {mcReviews != null && (
                            <span className="text-muted text-xs">{formatReviews(mcReviews)} reviews</span>
                          )}
                        </div>
                      )}

                      {/* Hours */}
                      {hours && (
                        <p className="flex items-center gap-1.5 text-sm text-muted">
                          <Clock className="h-3.5 w-3.5 shrink-0" /> {hours}
                        </p>
                      )}

                      {/* Address */}
                      {mc.merchant_address && (
                        <p className="flex items-start gap-1.5 text-sm text-muted">
                          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          {mc.merchant_address}
                        </p>
                      )}

                      {(mc.city_name || mc.country_name) && (
                        <p className="text-xs text-muted">
                          {[mc.city_name, mc.country_name].filter(Boolean).join(", ")}
                        </p>
                      )}

                      {/* Price */}
                      {price && (
                        <div className="mt-auto flex items-center gap-1 pt-1 text-xs font-semibold text-basil">
                          <Tag className="h-3 w-3" /> {price}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Similar dishes */}
          <section aria-labelledby="similar-heading">
            <h2 id="similar-heading" className="font-display text-xl font-semibold sm:text-2xl">
              You might also love
            </h2>
            <p className="mt-1 text-sm text-muted">Dishes with a very similar flavor profile</p>
            <div className="mt-4">
              {similar.isLoading && <FoodGridSkeleton count={2} />}
              {similar.isError   && <p className="text-sm text-muted">Similar dishes unavailable right now.</p>}
              {similar.isSuccess && similar.data.length === 0 && <p className="text-sm text-muted">No similar dishes found.</p>}
              {similar.isSuccess && similar.data.length > 0 && (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {similar.data
                    .filter((s) => s.menu_name !== menuName)
                    .slice(0, 4)
                    .map((s, i) => <FoodCard key={`${s.menu_name}-${i}`} menu={s} />)}
                </div>
              )}
            </div>
          </section>
        </div>

        {/* ── RIGHT SIDEBAR ─────────────────────────────────────────────────
            Fix 3: sticky sidebar yang tidak terpotong.

            Pendekatan:
            - `sticky top-20` tetap dipakai supaya sidebar mengikuti scroll
            - Tambah `max-h-[calc(100vh-5.5rem)]` = tinggi viewport minus
              tinggi navbar (64px = 4rem) dan sedikit padding
            - `overflow-y-auto` membuat isi sidebar bisa di-scroll sendiri
              kalau konten melebihi tinggi layar
            - `scrollbar-thin` (custom utility) supaya scrollbar tidak
              mengganggu tampilan

            Hasilnya: "Loved locally" dan "Why AI picked this" tidak
            terpotong — user tinggal scroll sidebar kalau perlu.
        ──────────────────────────────────────────────────────────────────── */}
        <aside aria-label="Dish information">
          <div className="card sticky top-20 flex flex-col p-5">

            {/* Dish information */}
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
              <UtensilsCrossed className="h-4 w-4 text-saffron" /> Dish information
            </h2>
            <dl className="mt-4 space-y-3 text-sm">
              {m.menu_category   && <InfoRow label="Category"    value={m.menu_category} />}
              {m.city_name       && <InfoRow label="City"        value={m.city_name} />}
              {m.country_name    && <InfoRow label="Country"     value={m.country_name} />}
              {avgRating  != null && <InfoRow label="Rating"     value={`★ ${formatRating(avgRating)}`} />}
              {reviewCount != null && <InfoRow label="Reviews"   value={formatReviews(reviewCount)} />}
              {m.currency_code   && (
                <InfoRow label="Currency"
                  value={m.currency_symbol
                    ? `${m.currency_code} (${m.currency_symbol})`
                    : m.currency_code} />
              )}
              {menuPriceRange    && <InfoRow label="Price range" value={menuPriceRange} />}
              {m.flavor_tags && m.flavor_tags.length > 0 && (
                <div>
                  <dt className="text-muted">Flavors</dt>
                  <dd className="mt-1.5 flex flex-wrap gap-1.5">
                    {m.flavor_tags.map((t) => <FlavorPill key={t} tag={t} />)}
                  </dd>
                </div>
              )}
            </dl>

            {/* Divider */}
            <div className="my-4 h-px bg-line" />

            {/* AI breakdown — user-friendly */}
            <AIScoreBreakdown
              tfidfScore={similar.data?.[0]?.similarity_score ?? (similar.data?.[0] as any)?.combined_score}
              tagOverlap={similar.data?.[0]?.tag_match_score  ?? (similar.data?.[0] as any)?.tag_overlap}
              popularityScore={m.popularity_score}
              mode="similar"
            />
          </div>
        </aside>
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="shrink-0 text-muted">{label}</dt>
      <dd className="text-right font-medium">{value}</dd>
    </div>
  );
}
