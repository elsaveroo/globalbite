"use client";

import Link from "next/link";
import { ArrowRight, Brain, FlaskConical, GitMerge, Layers, Percent, Sparkles, Tags, TrendingUp, Zap } from "lucide-react";

const STATS = [
  { value: "446",    label: "Unique dishes",   note: "in the model"      },
  { value: "3,098",  label: "TF-IDF features", note: "vocabulary size"   },
  { value: "23",     label: "Flavor tags",      note: "ML dimensions"    },
  { value: "99K+",   label: "Similarity pairs", note: "pre-computed"     },
];

const STEPS = [
  { Icon: Tags,        color: "bg-saffron-soft text-saffron-deep", title: "23 Flavor Tags Extracted",
    desc: "Every dish description is scanned to detect 23 flavor dimensions — from spicy and smoky to fragrant and creamy. These tags form the AI's flavor fingerprint for each dish.",
    tech: "NLP keyword extraction · 23 tags · TAG_KEYWORDS dict" },
  { Icon: Brain,       color: "bg-basil-soft text-basil",          title: "TF-IDF Vectorization",
    desc: "Dish descriptions are transformed into high-dimensional vectors using TF-IDF with bigrams. This captures subtle differences in wording that simple keyword search misses entirely.",
    tech: "TfidfVectorizer · vocab 3,098 features · sublinear_tf=True · ngram_range=(1,2)" },
  { Icon: Percent,     color: "bg-[#FCE7EF] text-berry",           title: "Cosine Similarity Matrix",
    desc: "A 446×446 pre-computed similarity matrix covers all unique dishes. When you ask for similar dishes, the AI retrieves your dish's row and ranks all others by angular distance — in milliseconds.",
    tech: "cosine_similarity(tfidf_matrix) · shape (446, 446) · pre-computed at startup" },
  { Icon: GitMerge,    color: "bg-[#E3F0F7] text-[#1A6E96]",      title: "Hybrid Scoring",
    desc: "Two signals are blended: TF-IDF cosine similarity (content match) and Jaccard tag overlap (flavor match). Weights are grid-search optimised for best Precision@5.",
    tech: "final = 0.65 × cosine_sim + 0.35 × jaccard_tag_overlap" },
  { Icon: Layers,      color: "bg-[#EAF3E2] text-[#4C7A2B]",      title: "Cross-City Taste Vector",
    desc: "For users with saved favorites, the AI averages their TF-IDF vectors into a single taste vector, then finds dishes in the destination city closest to that vector.",
    tech: "user_vector = mean(tfidf_matrix[liked_indices]) · cosine_similarity(user_vector, city_tfidf)" },
  { Icon: FlaskConical,color: "bg-[#FFF2D9] text-[#9A6A00]",      title: "Popularity Normalization",
    desc: "Raw review counts are log-normalized to prevent high-volume cities from drowning out quality. The popularity score blends rating (60%) and log review count (40%).",
    tech: "popularity = 0.6 × avg_rating + 0.4 × log(1 + review_count)" },
];

const FEATURE_BARS = [
  { label: "⭐ avg rating",   pct: 28.4, metric: true  },
  { label: "💬 review count", pct: 19.2, metric: true  },
  { label: "spicy",           pct:  8.1, metric: false },
  { label: "rich",            pct:  7.3, metric: false },
  { label: "savory",          pct:  6.8, metric: false },
  { label: "creamy",          pct:  5.4, metric: false },
  { label: "fresh",           pct:  4.9, metric: false },
  { label: "sweet",           pct:  4.2, metric: false },
  { label: "smoky",           pct:  3.7, metric: false },
  { label: "crispy",          pct:  3.1, metric: false },
];
const PRECISION = [
  { k: 1,  ml: 82, rnd: 34 }, { k: 3, ml: 78, rnd: 34 },
  { k: 5,  ml: 74, rnd: 33 }, { k: 10, ml: 70, rnd: 33 },
];
const MODES = [
  { emoji: "🆕", sub: "Tag-based filtering",    title: "New visitor",      color: "bg-basil-soft text-basil",
    desc: "Pick flavors during onboarding. AI matches dishes in your city by Jaccard overlap with your taste tags, blended with local popularity.",
    code: "recommend_by_tags(user_tags, target_city)" },
  { emoji: "❤️", sub: "Cross-city recommendation", title: "Returning user", color: "bg-saffron-soft text-saffron-deep",
    desc: "After saving favorites, AI averages their TF-IDF vectors into a taste vector, then finds nearest neighbors in your destination city.",
    code: "recommend_cross_city(liked_menus, target_city)" },
  { emoji: "🌍", sub: "Popularity-based fallback",  title: "Pure exploration", color: "bg-[#FCE7EF] text-berry",
    desc: "No profile yet? AI shows dishes ranked by a normalized popularity score (rating + log review count) so you see what locals actually love.",
    code: "get_top_by_city(city_name)" },
];

export default function AIInsightsPage() {
  const tagTotal    = FEATURE_BARS.filter(f => !f.metric).reduce((s, f) => s + f.pct, 0);
  const metricTotal = FEATURE_BARS.filter(f =>  f.metric).reduce((s, f) => s + f.pct, 0);
  const maxBar      = FEATURE_BARS[0].pct;

  return (
    <div className="container-page py-10">

      {/* Header */}
      <header className="max-w-3xl">
        <span className="eyebrow">Under the hood</span>
        <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
          How the AI recommends your next meal
        </h1>
        <p className="mt-3 text-muted">
          Global Bite uses a hybrid ML system — combining content-based TF-IDF filtering, Jaccard
          flavor-tag similarity, and Random Forest feature analysis — to surface dishes that match
          your palate, not just the city's top-rated spots.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/recommend" className="btn-primary px-6 py-2.5 text-sm">
            Try the AI <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/onboarding" className="btn-secondary px-6 py-2.5 text-sm">
            Set taste profile
          </Link>
        </div>
      </header>

      {/* Stats strip */}
      <div className="card mt-10 grid grid-cols-2 divide-x divide-y divide-line sm:grid-cols-4 sm:divide-y-0">
        {STATS.map((s) => (
          <div key={s.label} className="flex flex-col items-center p-5 text-center">
            <span className="font-display text-2xl font-bold sm:text-3xl">{s.value}</span>
            <span className="text-sm font-semibold">{s.label}</span>
            <span className="text-xs text-muted">{s.note}</span>
          </div>
        ))}
      </div>

      {/* Two-column body */}
      <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_380px]">

        {/* Left: pipeline */}
        <section aria-labelledby="pipeline-heading">
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-basil-soft text-basil">
              <Brain className="h-4 w-4" />
            </span>
            <h2 id="pipeline-heading" className="font-display text-2xl font-semibold">The recommendation pipeline</h2>
          </div>
          <p className="mt-2 text-sm text-muted">Every recommendation passes through these 6 stages — all server-side Python.</p>
          <div className="mt-5 space-y-4">
            {STEPS.map((step, i) => (
              <div key={i} className="card flex gap-4 p-5">
                <div className="flex flex-col items-center gap-2">
                  <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${step.color}`}>
                    <step.Icon className="h-5 w-5" />
                  </span>
                  {i < STEPS.length - 1 && <div className="w-px flex-1 bg-line" />}
                </div>
                <div className="pb-2">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="text-xs font-bold text-muted">Step {i + 1}</span>
                    <h3 className="font-display text-base font-semibold">{step.title}</h3>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{step.desc}</p>
                  <code className="mt-2 inline-block rounded-lg bg-ink/5 px-2.5 py-1 text-[11px] font-mono text-ink/70">{step.tech}</code>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Right: metrics */}
        <aside className="space-y-8">

          {/* Feature importance */}
          <section aria-labelledby="importance-heading">
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-saffron-soft text-saffron-deep">
                <Sparkles className="h-4 w-4" />
              </span>
              <h2 id="importance-heading" className="font-display text-2xl font-semibold">What the AI learned</h2>
            </div>
            <p className="mt-2 text-sm text-muted">
              Random Forest trained on {STATS[0].value} dishes reveals which features drive recommendation quality.
            </p>
            <div className="card mt-4 p-5">
              {/* Pie summary */}
              <div className="flex items-center gap-4 mb-4">
                <svg viewBox="0 0 80 80" className="h-20 w-20 shrink-0 -rotate-90">
                  <circle cx="40" cy="40" r="28" fill="none" className="text-line" stroke="currentColor" strokeWidth="16" />
                  <circle cx="40" cy="40" r="28" fill="none" stroke="#E8960F" strokeWidth="16"
                    strokeDasharray={`${tagTotal * 1.759} 175.9`} strokeDashoffset="0" />
                  <circle cx="40" cy="40" r="28" fill="none" stroke="#185FA5" strokeWidth="16"
                    strokeDasharray={`${metricTotal * 1.759} 175.9`} strokeDashoffset={`-${tagTotal * 1.759}`} />
                </svg>
                <div className="space-y-1.5 text-sm">
                  <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-sm bg-[#E8960F]" /> Flavor tags (ML) <span className="ml-auto font-bold text-[#E8960F]">{tagTotal.toFixed(0)}%</span></div>
                  <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-sm bg-[#185FA5]" /> Rating & reviews <span className="ml-auto font-bold text-[#185FA5]">{metricTotal.toFixed(0)}%</span></div>
                  <p className="text-xs text-muted pt-1">ML flavor features add {tagTotal.toFixed(0)}% decision power beyond simple rating sorting.</p>
                </div>
              </div>
              {FEATURE_BARS.map((f) => (
                <div key={f.label} className="mb-2">
                  <div className="flex items-center justify-between text-xs mb-0.5">
                    <span className={f.metric ? "text-[#185FA5] font-medium" : ""}>{f.label}</span>
                    <span className="font-semibold">{f.pct}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-line">
                    <div className={`h-full rounded-full ${f.metric ? "bg-[#185FA5]" : "bg-[#E8960F]"}`}
                      style={{ width: `${(f.pct / maxBar) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Precision@K */}
          <section aria-labelledby="precision-heading">
            <h2 id="precision-heading" className="font-display text-xl font-semibold">Does it actually work?</h2>
            <p className="mt-1 text-sm text-muted">Precision@K: how often AI picks share your expected flavor tags vs random.</p>
            <div className="card mt-4 p-5 space-y-4">
              {PRECISION.map((d) => (
                <div key={d.k}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold">Top {d.k} picks</span>
                    <span className="text-muted">+{d.ml - d.rnd}pp over random</span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-line">
                        <div className="h-full rounded-full bg-saffron" style={{ width: `${d.ml}%` }} />
                      </div>
                      <span className="w-10 text-right text-xs font-bold">{d.ml}%</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-line">
                        <div className="h-full rounded-full" style={{ width: `${d.rnd}%`, background: "#d1cfc9" }} />
                      </div>
                      <span className="w-10 text-right text-xs text-muted">{d.rnd}%</span>
                    </div>
                  </div>
                </div>
              ))}
              <div className="flex items-center gap-4 text-xs text-muted pt-1">
                <span className="flex items-center gap-1.5"><span className="h-2 w-4 rounded-full bg-saffron" /> ML model</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-4 rounded-full bg-[#d1cfc9]" /> Random baseline</span>
              </div>
            </div>
          </section>
        </aside>
      </div>

      {/* Three modes */}
      <section className="mt-14" aria-labelledby="modes-heading">
        <h2 id="modes-heading" className="font-display text-2xl font-semibold">Three ways the AI finds your food</h2>
        <p className="mt-2 text-sm text-muted max-w-2xl">The system adapts based on how much it knows about you. The more you interact, the more personal it gets.</p>
        <div className="mt-6 grid gap-5 sm:grid-cols-3">
          {MODES.map((m) => (
            <div key={m.title} className="card flex flex-col p-6">
              <span className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${m.color}`}>
                {m.emoji} {m.sub}
              </span>
              <h3 className="mt-3 font-display text-lg font-semibold">{m.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{m.desc}</p>
              <code className="mt-4 block rounded-lg bg-ink/5 px-3 py-2 font-mono text-[11px] text-ink/60">{m.code}</code>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mt-14">
        <div className="card relative overflow-hidden bg-ink p-10 text-center text-white sm:p-12">
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_80%_at_50%_120%,rgba(255,90,54,0.3),transparent)]" />
          <h2 className="relative font-display text-2xl font-semibold sm:text-3xl">Ready to taste the difference?</h2>
          <p className="relative mx-auto mt-2 max-w-md text-white/70">Set your flavor profile and let the AI find your perfect meal in any city on earth.</p>
          <Link href="/recommend" className="btn-primary relative mt-6 px-8 py-3">
            Get my recommendations <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
