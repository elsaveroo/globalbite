"use client";

import { Sparkles, TrendingUp, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

// ── Small badge shown on FoodCard image overlay ───────────────────────────────
export function AIScoreBadge({
  finalScore, tfidfScore, tagOverlap, mode, className,
}: {
  finalScore?: number; tfidfScore?: number; tagOverlap?: number;
  mode?: "cross-city" | "by-tags" | "top" | "similar"; className?: string;
}) {
  const score = finalScore ?? tfidfScore ?? tagOverlap;
  if (score == null) return null;
  const pct = Math.round(Math.min(score, 1) * 100);

  const dominant =
    mode === "top"    ? "popular"
    : mode === "by-tags" ? "taste"
    : "taste";

  const cfg = {
    taste:   { Icon: Sparkles,   label: "Great match",  bg: "bg-saffron-soft", text: "text-saffron-deep" },
    popular: { Icon: TrendingUp, label: "Popular here", bg: "bg-[#FFF2D9]",    text: "text-[#9A6A00]"   },
  }[dominant];

  return (
    <span className={cn(
      "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold",
      cfg.bg, cfg.text, className,
    )}>
      <cfg.Icon className="h-3 w-3" />
      {pct}% {cfg.label}
    </span>
  );
}

// ── Mini progress bar inside FoodCard ────────────────────────────────────────
export function AIMiniMeter({ score, label }: { score: number; label?: string }) {
  const pct   = Math.round(Math.min(score, 1) * 100);
  const color = pct >= 70 ? "bg-saffron" : pct >= 45 ? "bg-basil" : "bg-line";
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-line">
        <div className={cn("h-full rounded-full transition-all duration-700", color)}
             style={{ width: `${pct}%` }} />
      </div>
      <span className="text-[11px] font-medium text-muted">
        {label ?? `${pct}% match for you`}
      </span>
    </div>
  );
}

// ── "Why this dish?" breakdown — NO technical jargon ─────────────────────────
// Bar labels are user-friendly, descriptions are plain English.
const FRIENDLY_BARS: Record<string, { label: string; emoji: string }> = {
  "Content similarity": { label: "Flavor profile",   emoji: "🍽️" },
  "Flavor tag overlap": { label: "Taste tags",        emoji: "✨" },
  "Taste match":        { label: "Taste tags",        emoji: "✨" },
  "Popularity score":   { label: "Loved locally",    emoji: "❤️" },
};

const MODE_COPY: Record<string, { headline: string; sub: string }> = {
  "cross-city": {
    headline: "Picked just for you",
    sub:      "Based on dishes you've saved before, we found something here that matches your vibe.",
  },
  "by-tags": {
    headline: "Matches your taste",
    sub:      "This dish lines up with the flavors you told us you love.",
  },
  "similar": {
    headline: "Very similar dish",
    sub:      "Same flavor profile and style as the dish you're looking at.",
  },
  "top": {
    headline: "Local favorite",
    sub:      "One of the most loved dishes in this city.",
  },
};

export function AIScoreBreakdown({
  tfidfScore, tagOverlap, popularityScore,
  finalScore, tagMatchScore, mode,
}: {
  tfidfScore?: number; tagOverlap?: number; popularityScore?: number;
  finalScore?: number; tagMatchScore?: number;
  mode?: "cross-city" | "by-tags" | "top" | "similar";
}) {
  const bars: { key: string; value: number; color: string }[] = [];

  if (tfidfScore != null)
    bars.push({ key: "Content similarity", value: tfidfScore,                   color: "bg-basil"      });
  if (tagOverlap != null)
    bars.push({ key: "Flavor tag overlap", value: tagOverlap,                   color: "bg-saffron"    });
  if (tagMatchScore != null && tfidfScore == null)
    bars.push({ key: "Taste match",        value: tagMatchScore,                color: "bg-saffron"    });
  if (popularityScore != null)
    bars.push({ key: "Popularity score",   value: Math.min(popularityScore / 10, 1), color: "bg-[#E8960F]" });

  if (bars.length === 0) return null;

  const overall = finalScore != null ? Math.round(Math.min(finalScore, 1) * 100) : null;
  const copy    = mode ? MODE_COPY[mode] : null;

  return (
    <div className="rounded-2xl border border-line bg-white p-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-saffron-soft text-saffron-deep">
            <Zap className="h-3.5 w-3.5" />
          </span>
          <div>
            <p className="text-sm font-semibold leading-tight">
              {copy?.headline ?? "Why we picked this"}
            </p>
            {copy?.sub && (
              <p className="text-[11px] leading-snug text-muted">{copy.sub}</p>
            )}
          </div>
        </div>
        {overall != null && (
          <span className="shrink-0 text-sm font-bold text-saffron-deep">{overall}%</span>
        )}
      </div>

      {/* Score bars — friendly labels, no tech speak */}
      <div className="mt-3 space-y-2.5">
        {bars.map((bar) => {
          const meta = FRIENDLY_BARS[bar.key] ?? { label: bar.key, emoji: "📊" };
          const pct  = Math.round(Math.min(bar.value, 1) * 100);
          return (
            <div key={bar.key}>
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1 text-muted">
                  <span>{meta.emoji}</span> {meta.label}
                </span>
                <span className="font-semibold">{pct}%</span>
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-line">
                <div className={cn("h-full rounded-full transition-all duration-700", bar.color)}
                     style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
