import { apiRequest } from "./client";
import { getStoredToken } from "@/lib/auth/auth-context";
import type { Menu, MenuDetail } from "../types";

// ── Auth header helper ────────────────────────────────────────────────────────
function authHeaders(): Record<string, string> {
  const token = getStoredToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// ── Recommendations (public — no auth needed) ─────────────────────────────────
export const recommendCrossCity = (p: {
  favorites: string[];
  country: string;
  city: string;
  n?: number;
}) =>
  apiRequest<Menu[]>("/api/recommend/cross-city", {
    params: { liked: p.favorites, city: p.city, n: p.n ?? 9 },
  });

export const recommendByTags = (p: {
  tags: string[];
  country: string;
  city: string;
  n?: number;
}) =>
  apiRequest<Menu[]>("/api/recommend/by-tags", {
    params: { tags: p.tags, city: p.city, n: p.n ?? 9 },
  });

export const recommendTop = (p: {
  country: string;
  city: string;
  n?: number;
}) =>
  apiRequest<Menu[]>("/api/recommend/top", {
    params: { city: p.city, n: p.n ?? 9 },
  });

export const recommendSimilar = (menu: string, n = 6) =>
  apiRequest<Menu[]>("/api/recommend/similar", { params: { menu, n } });

export const explainRecommendation = (p: {
  menu: string;
  liked?: string[];
  tags?: string[];
}) =>
  apiRequest<RecommendExplanation>("/api/recommend/explain", {
    params: { menu: p.menu, liked: p.liked, tags: p.tags },
  });

// ── Menu & Merchants (public) ─────────────────────────────────────────────────
export const getMenus = () =>
  apiRequest<{ menus: Menu[] }>("/api/menus").then((r) => r.menus);

export const searchMenus = (q: string, n = 6) =>
  apiRequest<{ menus: Menu[] }>("/api/menus/search", { params: { q } })
    .then((r) => r.menus.slice(0, n));

export const getMenuDetail = (menu: string, city: string) =>
  apiRequest<MenuDetail>("/api/menu/detail", { params: { menu, city } });

// ── Geography (public) ────────────────────────────────────────────────────────
export const getCountries = () =>
  apiRequest<{ countries: string[] }>("/api/countries").then((r) => r.countries);

export const getCities = (country: string) =>
  apiRequest<{ cities: { city_name: string; country_name: string }[] }>("/api/cities")
    .then((r) =>
      r.cities
        .filter((c) => !country || c.country_name === country)
        .map((c) => c.city_name)
        .filter((v, i, a) => a.indexOf(v) === i)
        .sort(),
    );

// ── User preferences (requires auth) ─────────────────────────────────────────
export const getUserPreferences = () =>
  apiRequest<UserPreferences>("/api/user/preferences", {
    headers: authHeaders(),
  });

export const updateUserPreferences = (body: Partial<{
  taste_tags: string[];
  destination: { country: string; city: string } | null;
  onboarding_completed: boolean;
}>) =>
  apiRequest<UserPreferences>("/api/user/preferences", {
    method: "PUT",
    body,
    headers: authHeaders(),
  });

// ── Favorites (requires auth) ─────────────────────────────────────────────────
export const getUserFavorites = () =>
  apiRequest<{ favorites: { menu_name: string; added_at: string }[] }>(
    "/api/user/favorites",
    { headers: authHeaders() },
  ).then((r) => r.favorites.map((f) => f.menu_name));

export const addFavorite = (menu_name: string) =>
  apiRequest("/api/user/favorites", {
    method: "POST",
    body: { menu_name },
    headers: authHeaders(),
  });

export const removeFavorite = (menu_name: string) =>
  apiRequest(`/api/user/favorites/${encodeURIComponent(menu_name)}`, {
    method: "DELETE",
    headers: authHeaders(),
  });

// ── Model stats (public) ──────────────────────────────────────────────────────
export const getModelStats = () =>
  apiRequest<ModelStats>("/api/model/stats");

// ── Types ─────────────────────────────────────────────────────────────────────
export interface RecommendExplanation {
  menu_name: string;
  flavor_tags: string[];
  algorithm: string;
  scores: Record<string, number | string>;
  reasoning: string[];
}

export interface UserPreferences {
  taste_tags: string[];
  destination: { country: string; city: string } | null;
  onboarding_at: string | null;
}

export interface ModelStats {
  unique_menus: number;
  total_records: number;
  cities: number;
  countries: number;
  tfidf_features: number;
  flavor_tags: number;
  cosine_matrix_shape: number[];
  hybrid_weights: { tfidf: number; tag: number };
  model_source: string;
}

// ── Filter (public) ───────────────────────────────────────────────────────────
export const getFilteredMenus = (p: {
  city: string;
  categories?: string[];
  priceTier?: string;
  n?: number;
}) =>
  apiRequest<Menu[]>("/api/menus/filter", {
    params: {
      city:       p.city,
      categories: p.categories,
      price_tier: p.priceTier || undefined,
      n:          p.n ?? 30,
    },
  });

export const getFilterMeta = (city: string) =>
  apiRequest<{
    categories: string[];
    category_counts: Record<string, number>;
    price_tiers: Record<string, { label: string; min?: number; max?: number }>;
    currency_symbol: string;
  }>("/api/menus/filter-meta", { params: { city } });
