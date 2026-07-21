import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { FlavorTag } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const formatRating = (n?: number) =>
  typeof n === "number" ? n.toFixed(1) : "—";

export const formatReviews = (n?: number) => {
  if (typeof n !== "number") return "—";
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return String(n);
};

type FlavorFamily = "heat" | "savory" | "sweet" | "sharp" | "texture" | "aroma";

const FAMILY_OF: Record<FlavorTag, FlavorFamily> = {
  spicy: "heat", warming: "heat", bold: "heat", smoky: "heat",
  savory: "savory", umami: "savory", rich: "savory", buttery: "savory", earthy: "savory",
  sweet: "sweet", creamy: "sweet", fruity: "sweet", nutty: "sweet",
  sour: "sharp", tangy: "sharp", bitter: "sharp", refreshing: "sharp",
  crispy: "texture", soft: "texture", mild: "texture",
  fragrant: "aroma", herbal: "aroma", fresh: "aroma",
};

const FAMILY_STYLE: Record<FlavorFamily, { bg: string; text: string; ring: string; dot: string }> = {
  heat:    { bg: "bg-saffron-soft", text: "text-saffron-deep", ring: "ring-saffron/30", dot: "bg-saffron" },
  savory:  { bg: "bg-[#FFF2D9]", text: "text-[#9A6A00]", ring: "ring-gold/40", dot: "bg-gold" },
  sweet:   { bg: "bg-[#FCE7EF]", text: "text-berry", ring: "ring-berry/30", dot: "bg-berry" },
  sharp:   { bg: "bg-[#E3F0F7]", text: "text-[#1A6E96]", ring: "ring-[#1A6E96]/30", dot: "bg-[#1A6E96]" },
  texture: { bg: "bg-basil-soft", text: "text-basil", ring: "ring-basil/30", dot: "bg-basil" },
  aroma:   { bg: "bg-[#EAF3E2]", text: "text-[#4C7A2B]", ring: "ring-[#4C7A2B]/30", dot: "bg-[#4C7A2B]" },
};

export const flavorStyle = (tag: string) =>
  FAMILY_STYLE[FAMILY_OF[tag as FlavorTag] ?? "texture"];

export const FLAVOR_TAGS: FlavorTag[] = [
  "spicy", "savory", "sweet", "sour", "bitter", "tangy", "umami", "mild",
  "creamy", "crispy", "rich", "soft", "buttery", "smoky", "earthy",
  "fragrant", "herbal", "nutty", "bold", "warming", "refreshing", "fresh", "fruity",
];

export const toNumber = (v: unknown): number | null => {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v))) return Number(v);
  return null;
};

export const formatPriceRange = (
  min?: unknown,
  max?: unknown,
  currencySymbol?: string | null,
): string | null => {
  const lo = toNumber(min);
  const hi = toNumber(max);
  if (lo == null && hi == null) return null;
  const sym = currencySymbol ?? "";
  const fmt = (n: number) => `${sym}${n.toLocaleString()}`;
  if (lo != null && hi != null) return `${fmt(lo)} – ${fmt(hi)}`;
  return fmt((lo ?? hi)!);
};

const trimTime = (t?: string): string | null => {
  if (!t) return null;
  const m = t.match(/^(\d{1,2}):(\d{2})/);
  return m ? `${m[1].padStart(2, "0")}:${m[2]}` : t;
};

export const formatHours = (open?: string, close?: string): string | null => {
  const o = trimTime(open);
  const c = trimTime(close);
  if (o === "00:00" && c === "00:00") return null;
  if (o && c) return `${o} – ${c}`;
  return o ?? c ?? null;
};