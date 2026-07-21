"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  ChevronDown, Compass, Heart, LogOut, Menu,
  UtensilsCrossed, User as UserIcon, X, MapPin, Sparkles,
} from "lucide-react";
import { useAuth } from "@/lib/auth/auth-context";
import { usePreferences } from "@/lib/store/preferences-store";
import { DestinationSelector } from "@/components/destination/destination-selector";
import { cn } from "@/lib/utils";
import { SearchCommand } from "./search-command";

const NAV = [
  { href: "/recommend", label: "For you",  icon: Sparkles },
  { href: "/explore",   label: "Explore",  icon: Compass  },
  { href: "/favorites", label: "Favorites", icon: Heart   },
];

export function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const pathname    = usePathname();
  const router      = useRouter();
  const [mobileOpen,   setMobileOpen]   = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  if (pathname?.startsWith("/onboarding")) return null;

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-50 border-b border-line/80 bg-white/90 backdrop-blur-md">
      <nav className="container-page flex h-16 items-center justify-between gap-3">

        {/* ── Logo ─────────────────────────────────────────────────────────── */}
        <Link href="/"
          className="flex shrink-0 items-center gap-2 font-display text-xl font-semibold text-ink">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-saffron text-white shadow-soft">
            <UtensilsCrossed className="h-4 w-4" />
          </span>
          Global Bite
        </Link>

        {/* ── Desktop nav links ────────────────────────────────────────────── */}
        <div className="hidden items-center gap-1 md:flex">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link key={href} href={href}
                className={cn(
                  "flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-all duration-200",
                  active
                    ? "bg-saffron text-white shadow-soft"
                    : "text-muted hover:bg-ink/5 hover:text-ink",
                )}>
                <Icon className="h-3.5 w-3.5" />
                {label}
              </Link>
            );
          })}
        </div>

        {/* ── Desktop right ─────────────────────────────────────────────────── */}
        <div className="hidden items-center gap-2 md:flex">
          <DestinationChip />
          <SearchCommand variant="bar" />

          {isAuthenticated ? (
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full border border-line bg-white py-1.5 pl-1.5 pr-4 text-sm font-medium shadow-soft hover:border-ink/30 hover:shadow-lift transition-all"
                aria-haspopup="menu"
                aria-expanded={userMenuOpen}
              >
                <span className="grid h-7 w-7 place-items-center rounded-full bg-basil text-xs font-bold text-white">
                  {user?.name?.[0]?.toUpperCase() ?? "U"}
                </span>
                {user?.name?.split(" ")[0]}
              </button>

              {userMenuOpen && (
                <div role="menu"
                  className="absolute right-0 mt-2 w-52 overflow-hidden rounded-2xl border border-line bg-white py-1.5 shadow-lift">
                  <Link href="/dashboard" role="menuitem"
                    onClick={() => setUserMenuOpen(false)}
                    className="block px-4 py-2.5 text-sm hover:bg-ink/5">Dashboard</Link>
                  <Link href="/favorites" role="menuitem"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-ink/5">
                    <Heart className="h-4 w-4 text-saffron" /> Favorites
                  </Link>
                  <Link href="/profile" role="menuitem"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-ink/5">
                    <UserIcon className="h-4 w-4" /> Profile
                  </Link>
                  <div className="my-1 border-t border-line" />
                  <button role="menuitem" onClick={handleLogout}
                    className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-saffron hover:bg-saffron-soft">
                    <LogOut className="h-4 w-4" /> Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login"
                className="rounded-full px-4 py-2 text-sm font-medium text-muted hover:bg-ink/5 hover:text-ink transition-colors">
                Sign in
              </Link>
              <Link href="/register"
                className="btn-primary px-5 py-2 text-sm">
                Start free
              </Link>
            </div>
          )}
        </div>

        {/* ── Mobile: destination + hamburger ─────────────────────────────── */}
        <div className="flex items-center gap-2 md:hidden">
          <DestinationChip compact />
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="grid h-9 w-9 place-items-center rounded-full border border-line bg-white shadow-soft"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {/* ── Mobile drawer ─────────────────────────────────────────────────── */}
      {mobileOpen && (
        <div className="border-t border-line bg-white md:hidden">
          <div className="container-page flex flex-col gap-1 py-4">

            {/* Search */}
            <div className="pb-2">
              <SearchCommand variant="block" onNavigate={() => setMobileOpen(false)} />
            </div>

            {/* Nav items — eye-catching active state */}
            {NAV.map(({ href, label, icon: Icon }) => {
              const active = pathname === href;
              return (
                <Link key={href} href={href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl px-4 py-3 text-base font-semibold transition-all",
                    active
                      ? "bg-saffron text-white shadow-soft"
                      : "text-ink hover:bg-ink/5",
                  )}>
                  <span className={cn(
                    "grid h-8 w-8 place-items-center rounded-xl",
                    active ? "bg-white/20" : "bg-ink/5",
                  )}>
                    <Icon className="h-4 w-4" />
                  </span>
                  {label}
                </Link>
              );
            })}

            <div className="my-2 h-px bg-line" />

            {/* Auth section */}
            {isAuthenticated ? (
              <>
                {/* User info strip */}
                <div className="flex items-center gap-3 rounded-2xl bg-paper px-4 py-3">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-basil text-sm font-bold text-white shrink-0">
                    {user?.name?.[0]?.toUpperCase() ?? "U"}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{user?.name}</p>
                    <p className="truncate text-xs text-muted">{user?.email}</p>
                  </div>
                </div>
                <Link href="/dashboard" onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-4 py-2.5 text-sm font-medium text-muted hover:bg-ink/5">
                  Dashboard
                </Link>
                <Link href="/profile"   onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-muted hover:bg-ink/5">
                  <UserIcon className="h-4 w-4" /> Profile
                </Link>
                <button onClick={handleLogout}
                  className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-left text-sm font-semibold text-saffron hover:bg-saffron-soft">
                  <LogOut className="h-4 w-4" /> Sign out
                </button>
              </>
            ) : (
              /* Eye-catching auth buttons on mobile */
              <div className="space-y-2 pt-1">
                <Link href="/register" onClick={() => setMobileOpen(false)}
                  className="btn-primary w-full py-3 text-base">
                  Start free — it's quick!
                </Link>
                <Link href="/login" onClick={() => setMobileOpen(false)}
                  className="btn-secondary w-full py-3 text-base">
                  Sign in
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

// ─── Destination chip ──────────────────────────────────────────────────────────
function DestinationChip({ compact }: { compact?: boolean }) {
  const destination    = usePreferences((s) => s.destination);
  const setDestination = usePreferences((s) => s.setDestination);
  const recents        = usePreferences((s) => s.recentDestinations);

  const [open,    setOpen]    = useState(false);
  const [country, setCountry] = useState(destination?.country ?? "");
  const [city,    setCity]    = useState(destination?.city    ?? "");

  const openModal = () => {
    setCountry(destination?.country ?? "");
    setCity(destination?.city       ?? "");
    setOpen(true);
  };
  const save = () => {
    if (country && city) { setDestination({ country, city }); setOpen(false); }
  };

  return (
    <>
      <button onClick={openModal}
        className={cn(
          "flex items-center gap-1.5 rounded-full border border-line bg-white font-medium shadow-soft transition-all hover:border-saffron/40 hover:shadow-lift",
          compact ? "px-3 py-1.5 text-xs" : "px-3.5 py-2 text-sm",
        )}
        aria-haspopup="dialog">
        <MapPin className={cn("text-saffron", compact ? "h-3.5 w-3.5" : "h-4 w-4")} />
        <span className="max-w-[110px] truncate">
          {destination ? destination.city : "Destination"}
        </span>
        <ChevronDown className="h-3 w-3 text-muted" />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[60] grid place-items-center bg-ink/50 p-4 backdrop-blur-sm"
          role="dialog" aria-modal="true" aria-label="Change destination"
          onClick={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <div className="card w-full max-w-lg p-6 animate-fade-up">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="font-display text-2xl font-semibold">Where are you headed?</h2>
                <p className="mt-1 text-sm text-muted">We'll tailor every dish to your destination.</p>
              </div>
              <button onClick={() => setOpen(false)} aria-label="Close"
                className="grid h-8 w-8 place-items-center rounded-full hover:bg-ink/5">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5">
              <DestinationSelector country={country} city={city}
                onCountry={setCountry} onCity={setCity} />
            </div>

            {recents.length > 0 && (
              <div className="mt-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">Recent</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {recents.map((r) => (
                    <button key={`${r.country}-${r.city}`}
                      onClick={() => { setCountry(r.country); setCity(r.city); }}
                      className="rounded-full border border-line bg-paper px-3 py-1.5 text-sm hover:border-basil/50 hover:bg-basil-soft/40 transition-colors">
                      {r.city}, {r.country}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button onClick={save} disabled={!city} className="btn-primary mt-6 w-full py-3">
              Update destination
            </button>
          </div>
        </div>
      )}
    </>
  );
}
