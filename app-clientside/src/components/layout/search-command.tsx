"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, Loader2, MapPin } from "lucide-react";
import { searchMenus } from "@/lib/api/services";
import { cn } from "@/lib/utils";

const detailHref = (m: { menu_name: string; city_name?: string }) =>
  `/food/${encodeURIComponent(m.menu_name)}${m.city_name ? `?city=${encodeURIComponent(m.city_name)}` : ""}`;

export function SearchCommand({
  variant = "bar",
  onNavigate,
}: {
  variant?: "bar" | "block";
  onNavigate?: () => void;
}) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const wrapRef = useRef<HTMLDivElement>(null);

  const search = useQuery({
    queryKey: ["global-search", q],
    queryFn: () => searchMenus(q, 6),
    enabled: q.trim().length >= 2,
    staleTime: 30_000,
  });

  const results = search.data ?? [];
  const showPanel = open && q.trim().length >= 2;

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const go = (m: { menu_name: string; city_name?: string }) => {
    setOpen(false);
    setQ("");
    onNavigate?.();
    router.push(detailHref(m));
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!showPanel || results.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (i + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i <= 0 ? results.length - 1 : i - 1));
    } else if (e.key === "Enter" && active >= 0) {
      e.preventDefault();
      go(results[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div ref={wrapRef} className={cn("relative", variant === "bar" ? "w-60" : "w-full")}>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input
          type="search"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder="Search dishes…"
          aria-label="Search dishes"
          role="combobox"
          aria-expanded={showPanel}
          aria-controls="global-search-results"
          className="field h-10 pl-10 text-sm"
        />
        {search.isFetching && (
          <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted" />
        )}
      </div>

      {showPanel && (
        <ul
          id="global-search-results"
          role="listbox"
          className="absolute z-50 mt-1 max-h-72 w-full overflow-auto rounded-xl border border-line bg-white py-1 shadow-lift"
        >
          {results.length > 0 ? (
            results.map((m, i) => (
              <li key={m.menu_name} role="option" aria-selected={i === active}>
                <button
                  onClick={() => go(m)}
                  onMouseEnter={() => setActive(i)}
                  className={cn(
                    "flex w-full items-center justify-between gap-2 px-4 py-2.5 text-left text-sm",
                    i === active ? "bg-ink/5" : "hover:bg-ink/5",
                  )}
                >
                  <span className="font-medium">{m.menu_name}</span>
                  <span className="flex shrink-0 items-center gap-1 text-xs text-muted">
                    <MapPin className="h-3 w-3" />
                    {m.city_name}
                  </span>
                </button>
              </li>
            ))
          ) : (
            <li className="px-4 py-3 text-sm text-muted">
              {search.isFetching ? "Searching…" : `No results for "${q}".`}
            </li>
          )}
        </ul>
      )}
    </div>
  );
}