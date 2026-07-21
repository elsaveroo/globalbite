import Link from "next/link";
import { UtensilsCrossed } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-line bg-white">
      <div className="container-page flex flex-col items-start justify-between gap-6 py-10 sm:flex-row sm:items-center">
        <div>
          <p className="flex items-center gap-2 font-display text-lg font-semibold">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-saffron text-white">
              <UtensilsCrossed className="h-3.5 w-3.5" />
            </span>
            Global Bite
          </p>
          <p className="mt-1.5 max-w-xs text-sm text-muted">
            Discover local flavors wherever you travel.
          </p>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
          <Link href="/explore" className="hover:text-ink">Explore</Link>
          <Link href="/recommend" className="hover:text-ink">For you</Link>
          <Link href="/favorites" className="hover:text-ink">Favorites</Link>
        </nav>
        <p className="text-xs text-muted">© {new Date().getFullYear()} Global Bite</p>
      </div>
    </footer>
  );
}
