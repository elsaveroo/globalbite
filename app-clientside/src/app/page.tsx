"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Compass, Globe2, Heart, MapPin, Sparkles, UtensilsCrossed } from "lucide-react";
import { getMenus } from "@/lib/api/services";
import { FlavorPill } from "@/components/food/score-badge";
import { AuthAwareLink } from "@/components/auth/auth-link";

export default function LandingPage() {
  const menus = useQuery({ queryKey: ["all-menus"], queryFn: () => getMenus(), staleTime: 5 * 60_000 });

  const stats = useMemo(() => {
    const list = menus.data ?? [];
    return {
      countries: new Set(list.map((m) => m.country_name)).size,
      cities: new Set(list.map((m) => m.city_name)).size,
      dishes: list.length,
    };
  }, [menus.data]);

  return (
    <div>
      {/* ============================== HERO ============================== */}
      <section className="relative overflow-hidden">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(70%_60%_at_50%_0%,#E0F1F0_0%,transparent_70%)]" />
        <div className="container-page flex flex-col items-center pb-16 pt-20 text-center sm:pb-24 sm:pt-28">
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-1.5 text-sm text-muted shadow-soft">
            <Compass className="h-4 w-4 text-basil" /> Your travel companion for food
          </span>
          <h1 className="mt-6 max-w-3xl font-display text-4xl font-semibold leading-[1.1] sm:text-6xl">
            Taste the world, <span className="text-saffron">your way.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted">
            Every city hides dishes worth traveling for. Tell us what you love,
            and we'll point you to the flavors that feel like they were made for you.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <AuthAwareLink authedHref="/recommend" guestHref="/login" className="btn-primary px-8 py-3.5 text-base">
              Start exploring <ArrowRight className="h-4 w-4" />
            </AuthAwareLink>
            <Link href="/explore" className="btn-secondary px-8 py-3.5 text-base">
              Browse destinations
            </Link>
          </div>

          {/* Flavor language teaser — product signature */}
          <div className="mt-12 flex max-w-md flex-wrap justify-center gap-2">
            {["spicy", "umami", "sweet", "crispy", "fragrant", "tangy"].map((t) => (
              <FlavorPill key={t} tag={t} size="md" />
            ))}
          </div>
        </div>
      </section>

      {/* ============================ STATS BAND ========================== */}
      <section className="container-page">
        <div className="card grid grid-cols-1 divide-y divide-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <Stat icon={Globe2} value={stats.countries ? `${stats.countries}` : "—"} label="Countries" note="From Tokyo to Toulouse" />
          <Stat icon={MapPin} value={stats.cities ? `${stats.cities}` : "—"} label="Cities" note="Each with its own flavor map" />
          <Stat icon={UtensilsCrossed} value={stats.dishes ? `${stats.dishes}+` : "—"} label="Local dishes" note="Curated, rated, and loved" />
        </div>
      </section>

      {/* ======================= WHAT IS GLOBAL BITE ====================== */}
      <section className="container-page mt-20">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <span className="eyebrow">What is Global Bite?</span>
            <h2 className="mt-3 font-display text-3xl font-semibold sm:text-4xl">
              A food guide that actually knows your taste.
            </h2>
            <p className="mt-4 text-muted">
              Most travel guides show everyone the same ten restaurants. Global Bite
              starts with <em>you</em> — the flavors you crave, the dishes you've loved —
              and turns every trip into a culinary adventure built around your palate.
            </p>
            <p className="mt-3 text-muted">
              Save your favorite dishes, set your taste profile, pick a destination,
              and watch the city open up: street food locals queue for, desserts worth
              a detour, and the spots that serve them.
            </p>
          </div>
          <ul className="grid gap-4">
            <Feature icon={Sparkles} title="Made for your taste" text="Recommendations shaped by the flavors and dishes you actually love — not generic top-10 lists." />
            <Feature icon={Heart} title="Favorites that travel with you" text="Loved a laksa in Singapore? We'll find its spiritual cousins in Bangkok, Tokyo, or Istanbul." />
            <Feature icon={Compass} title="Discover like a local" text="Explore what each city is truly known for, from night-market skewers to century-old desserts." />
          </ul>
        </div>
      </section>

      {/* ============================ HOW IT WORKS ========================= */}
      <section className="container-page mt-20">
        <span className="eyebrow">How it works</span>
        <h2 className="mt-3 max-w-lg font-display text-3xl font-semibold sm:text-4xl">
          Three steps to your next favorite meal.
        </h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          <Step n="1" title="Tell us what you love" text="Pick the flavors that make you happy — spicy, creamy, smoky, fresh — or save dishes you already adore." />
          <Step n="2" title="Choose a destination" text="Heading to Seoul? Naples? Mexico City? Set your destination in one tap." />
          <Step n="3" title="Eat like you mean it" text="Get a personal shortlist of local dishes, see where they're served, and start tasting." />
        </div>
      </section>

      {/* =============================== CTA ============================== */}
      <section className="container-page mt-20">
        <div className="card relative overflow-hidden bg-ink p-10 text-center text-white sm:p-14">
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_80%_at_50%_120%,rgba(255,90,54,0.35),transparent)]" />
          <h2 className="relative font-display text-3xl font-semibold sm:text-4xl">
            Your next trip deserves better meals.
          </h2>
          <p className="relative mx-auto mt-3 max-w-md text-white/70">
            Join free and build your taste profile in under a minute.
          </p>
          <AuthAwareLink authedHref="/dashboard" guestHref="/register" className="btn-primary relative mt-7 px-8 py-3.5 text-base">
            Create my taste profile <ArrowRight className="h-4 w-4" />
          </AuthAwareLink>
        </div>
      </section>
    </div>
  );
}

function Stat({ icon: Icon, value, label, note }: { icon: typeof Globe2; value: string; label: string; note: string }) {
  return (
    <div className="flex items-center gap-4 p-6 sm:flex-col sm:items-center sm:p-8 sm:text-center">
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-basil-soft text-basil">
        <Icon className="h-6 w-6" />
      </span>
      <div>
        <p className="font-display text-3xl font-semibold tabular-nums sm:text-4xl">{value}</p>
        <p className="text-sm font-semibold">{label}</p>
        <p className="mt-0.5 text-xs text-muted">{note}</p>
      </div>
    </div>
  );
}

function Feature({ icon: Icon, title, text }: { icon: typeof Sparkles; title: string; text: string }) {
  return (
    <li className="card flex gap-4 p-5">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-saffron-soft text-saffron-deep">
        <Icon className="h-5 w-5" />
      </span>
      <div>
        <h3 className="font-semibold">{title}</h3>
        <p className="mt-1 text-sm text-muted">{text}</p>
      </div>
    </li>
  );
}

function Step({ n, title, text }: { n: string; title: string; text: string }) {
  return (
    <div className="card p-6">
      <span className="grid h-9 w-9 place-items-center rounded-full bg-ink font-display text-sm font-semibold text-white">{n}</span>
      <h3 className="mt-4 font-display text-xl font-semibold">{title}</h3>
      <p className="mt-1.5 text-sm text-muted">{text}</p>
    </div>
  );
}