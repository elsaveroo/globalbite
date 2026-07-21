"""
Global Bite — Recommendation Engine v2.1
=========================================
Model loading supports TWO modes:

  MODE A — 3 separate PKL files (output dari training notebook upgrade):
    • cosine_sim_matrix.pkl
    • tfidf_matrix.pkl
    • tfidf_vectorizer.pkl
    • global_bite_model.pkl  (untuk df_unique_menu, df_final, VALID_TAGS)

  MODE B — single bundled PKL (legacy):
    • global_bite_model.pkl

Jika 3 file terpisah ditemukan, matriks dari sana dipakai (prioritas).
Jika tidak, fallback ke global_bite_model.pkl.
"""

import os
import joblib
import pickle
import numpy as np
import warnings
from sklearn.metrics.pairwise import cosine_similarity

warnings.filterwarnings("ignore")

# ─── Constants ────────────────────────────────────────────────────────────────
TFIDF_WEIGHT = 0.65
TAG_WEIGHT   = 0.35

# ─── Load model ───────────────────────────────────────────────────────────────
df_unique_menu    = None
df_final          = None
cosine_sim_matrix = None
tfidf             = None
tfidf_matrix      = None
TAG_KEYWORDS      = {}
VALID_TAGS        = []
_model_source     = "not loaded"

def _load_pkl(path):
    with open(path, "rb") as f:
        return pickle.load(f)

def _try_load():
    global df_unique_menu, df_final, cosine_sim_matrix, tfidf, tfidf_matrix
    global TAG_KEYWORDS, VALID_TAGS, _model_source

    # ── Cek apakah 3 PKL terpisah tersedia ───────────────────────────────────
    sep_csm   = "cosine_sim_matrix.pkl"
    sep_tfidf = "tfidf_matrix.pkl"
    sep_vec   = "tfidf_vectorizer.pkl"
    bundle    = "global_bite_model.pkl"

    has_separate = all(os.path.exists(p) for p in [sep_csm, sep_tfidf, sep_vec])
    has_bundle   = os.path.exists(bundle)

    if not has_separate and not has_bundle:
        print("❌ No model files found. Place PKL files in the same folder as this script.")
        return

    # ── Load data (df, tags) dari bundle ─────────────────────────────────────
    if has_bundle:
        bundle_model  = joblib.load(bundle)
        df_unique_menu = bundle_model["df_unique_menu"]
        df_final       = bundle_model["df_final"]
        TAG_KEYWORDS   = bundle_model.get("TAG_KEYWORDS", {})
        VALID_TAGS     = bundle_model.get("VALID_TAGS", [])

    # ── Load matrices: prioritaskan 3 PKL terpisah ───────────────────────────
    if has_separate:
        cosine_sim_matrix = _load_pkl(sep_csm)
        tfidf_matrix      = _load_pkl(sep_tfidf)
        tfidf             = _load_pkl(sep_vec)
        _model_source     = "3 separate PKL files (training upgrade output)"
        print(f"✅ Loaded 3 separate PKL files")
    else:
        cosine_sim_matrix = bundle_model["cosine_sim_matrix"]
        tfidf_matrix      = bundle_model["tfidf_matrix"]
        tfidf             = bundle_model["tfidf_vectorizer"]
        _model_source     = "global_bite_model.pkl (bundle)"
        print(f"✅ Loaded from global_bite_model.pkl")

    n_menus   = len(df_unique_menu)
    n_matrix  = cosine_sim_matrix.shape[0]
    n_tfidf_r = tfidf_matrix.shape[0]

    if not (n_menus == n_matrix == n_tfidf_r):
        print(f"❌ Shape mismatch: df={n_menus}, cosine={n_matrix}, tfidf={n_tfidf_r}")
        return

    print(f"   menus={n_menus} | tfidf_features={tfidf_matrix.shape[1]} | source={_model_source}")

_try_load()


# ─── Helpers ──────────────────────────────────────────────────────────────────
def compute_tag_overlap(tags_a, tags_b):
    set_a, set_b = set(tags_a), set(tags_b)
    if not set_a and not set_b:
        return 0.0
    inter = len(set_a & set_b)
    union = len(set_a | set_b)
    return inter / union if union else 0.0

def _normalize(scores):
    lo, hi = scores.min(), scores.max()
    return (scores - lo) / (hi - lo) if hi > lo else np.full_like(scores, 0.5, dtype=float)

def _row(idx):
    """Return tfidf matrix row as dense array."""
    row = tfidf_matrix[idx]
    return np.asarray(row.todense() if hasattr(row, "todense") else row)


# ─── Core functions ───────────────────────────────────────────────────────────
def recommend_cross_city(liked_menus, target_city, top_n=9):
    if df_unique_menu is None:
        return {"error": "Model not loaded."}

    liked_idx = []
    for menu in liked_menus:
        m = df_unique_menu[df_unique_menu["menu_name"].str.lower() == menu.lower()]
        if not m.empty:
            liked_idx.append(m.index[0])
    if not liked_idx:
        return {"error": "None of the liked menus were found in the dataset."}

    # Taste vector = average TF-IDF of liked dishes
    user_vector = np.mean(np.vstack([_row(i) for i in liked_idx]), axis=0, keepdims=True)
    user_tags   = set()
    for i in liked_idx:
        user_tags.update(df_unique_menu.loc[i, "flavor_tags"])

    city_mask  = df_unique_menu["city_name"].str.lower() == target_city.lower()
    city_menus = df_unique_menu[city_mask].copy()
    if city_menus.empty:
        return {"error": f"City '{target_city}' not found."}

    city_idx     = city_menus.index.tolist()
    city_tfidf   = np.vstack([_row(i) for i in city_idx])
    tfidf_sims   = cosine_similarity(user_vector, city_tfidf).flatten()
    tag_overlaps = np.array([
        compute_tag_overlap(user_tags, set(df_unique_menu.loc[i, "flavor_tags"]))
        for i in city_idx
    ])
    combined = tfidf_sims * TFIDF_WEIGHT + tag_overlaps * TAG_WEIGHT
    norm_pop = _normalize(city_menus["popularity_score"].values)
    final    = combined * 0.6 + norm_pop * 0.4

    liked_lower = {m.lower() for m in liked_menus}
    scored = sorted(enumerate(zip(final, tfidf_sims, tag_overlaps)), key=lambda x: x[1][0], reverse=True)

    results = []
    for i, (fscore, ts, to) in scored:
        row = city_menus.iloc[i]
        if row["menu_name"].lower() in liked_lower:
            continue
        results.append(_build_menu(row,
            similarity_score=round(float(ts), 4),
            tag_match_score=round(float(to), 4),
            popularity_score=round(float(row["popularity_score"]), 4),
            final_score=round(float(fscore), 4),
        ))
        if len(results) >= top_n:
            break
    return results


def recommend_by_tags(user_tags, target_city, top_n=9):
    if df_unique_menu is None:
        return {"error": "Model not loaded."}

    valid = [t for t in user_tags if t in VALID_TAGS]
    if not valid:
        return {"error": f"No valid tags. Choose from: {VALID_TAGS}"}

    city_mask  = df_unique_menu["city_name"].str.lower() == target_city.lower()
    city_menus = df_unique_menu[city_mask].copy()
    if city_menus.empty:
        return {"error": f"City '{target_city}' not found."}

    user_set = set(valid)
    city_menus = city_menus.copy()
    city_menus["tag_match_score"] = [
        len(user_set & set(row["flavor_tags"])) / len(user_set) if user_set else 0
        for _, row in city_menus.iterrows()
    ]
    city_menus["_norm_pop"] = _normalize(city_menus["popularity_score"].values)
    city_menus["final_score"] = city_menus["tag_match_score"] * 0.6 + city_menus["_norm_pop"] * 0.4

    results = []
    for _, row in city_menus.nlargest(top_n, "final_score").iterrows():
        results.append(_build_menu(row,
            tag_match_score=round(float(row["tag_match_score"]), 4),
            popularity_score=round(float(row["popularity_score"]), 4),
            final_score=round(float(row["final_score"]), 4),
        ))
    return results


def get_top_by_city(city_name, top_n=9):
    if df_final is None:
        return {"error": "Model not loaded."}

    mask = df_final["city_name"].str.lower() == city_name.lower()
    data = df_final[mask]
    if data.empty:
        return {"error": f"City '{city_name}' not found."}

    top = (data
           .sort_values("popularity_score", ascending=False)
           .drop_duplicates("menu_name")
           .head(top_n))

    results = []
    for _, row in top.iterrows():
        results.append(_build_menu(row,
            merchant_name=row.get("merchant_name", ""),
            merchant_address=row.get("merchant_address", ""),
            price_min=float(row.get("price_min", 0)),
            price_max=float(row.get("price_max", 0)),
            opening_time=str(row.get("opening_time", "")),
            closing_time=str(row.get("closing_time", "")),
            popularity_score=round(float(row.get("popularity_score", 0)), 4),
        ))
    return results


def get_similar_menus(menu_name, top_n=6):
    if df_unique_menu is None:
        return {"error": "Model not loaded."}

    matches = df_unique_menu[df_unique_menu["menu_name"].str.lower() == menu_name.lower()]
    if matches.empty:
        return {"error": f"Menu '{menu_name}' not found."}

    idx          = matches.index[0]
    input_tags   = df_unique_menu.loc[idx, "flavor_tags"]
    tfidf_scores = cosine_sim_matrix[idx]

    results = []
    for i in range(len(df_unique_menu)):
        if i == idx:
            continue
        tag_sim  = compute_tag_overlap(input_tags, df_unique_menu.loc[i, "flavor_tags"])
        combined = float(tfidf_scores[i]) * TFIDF_WEIGHT + tag_sim * TAG_WEIGHT
        results.append((i, combined, float(tfidf_scores[i]), tag_sim))
    results.sort(key=lambda x: x[1], reverse=True)

    output = []
    for i, combined, ts, tag_s in results[:top_n]:
        row = df_unique_menu.iloc[i]
        output.append(_build_menu(row,
            combined_score=round(combined, 4),
            similarity_score=round(ts, 4),
            tag_overlap=round(tag_s, 4),
        ))
    return output


# ─── Explainability ───────────────────────────────────────────────────────────
def explain_recommendation(menu_name, liked_menus=None, user_tags=None):
    if df_unique_menu is None:
        return {"error": "Model not loaded."}

    matches = df_unique_menu[df_unique_menu["menu_name"].str.lower() == menu_name.lower()]
    if matches.empty:
        return {"error": f"Menu '{menu_name}' not found."}

    idx       = matches.index[0]
    row       = df_unique_menu.iloc[idx]
    dish_tags = set(row["flavor_tags"])
    result    = {
        "menu_name": row["menu_name"],
        "flavor_tags": row["flavor_tags"],
        "scores": {},
        "algorithm": None,
        "reasoning": [],
    }

    if liked_menus:
        liked_idx = [
            df_unique_menu[df_unique_menu["menu_name"].str.lower() == m.lower()].index[0]
            for m in liked_menus
            if not df_unique_menu[df_unique_menu["menu_name"].str.lower() == m.lower()].empty
        ]
        if liked_idx:
            user_vec = np.mean(np.vstack([_row(i) for i in liked_idx]), axis=0, keepdims=True)
            user_tag_set = set()
            for i in liked_idx:
                user_tag_set.update(df_unique_menu.loc[i, "flavor_tags"])
            cosine_s  = float(cosine_similarity(user_vec, _row(idx).reshape(1, -1)).flatten()[0])
            jaccard_s = compute_tag_overlap(user_tag_set, dish_tags)
            shared    = sorted(user_tag_set & dish_tags)
            result["algorithm"] = "Cross-city (TF-IDF cosine + Jaccard tag overlap)"
            result["scores"]    = {
                "content_similarity": round(cosine_s,  4),
                "tag_overlap":        round(jaccard_s, 4),
                "combined":           round(cosine_s * TFIDF_WEIGHT + jaccard_s * TAG_WEIGHT, 4),
                "weights":            f"TF-IDF {TFIDF_WEIGHT} / Tag {TAG_WEIGHT}",
            }
            result["reasoning"] = [
                f"Content similarity with your taste vector: {round(cosine_s*100)}%",
                f"Shared flavor tags: {', '.join(shared) if shared else 'none'} — Jaccard {round(jaccard_s*100)}%",
                f"Hybrid score: {round((cosine_s*TFIDF_WEIGHT + jaccard_s*TAG_WEIGHT)*100)}% overall match",
            ]

    elif user_tags:
        valid_set = set(t for t in user_tags if t in VALID_TAGS)
        jaccard_s = compute_tag_overlap(valid_set, dish_tags)
        shared    = sorted(valid_set & dish_tags)
        result["algorithm"] = "Tag-based (Jaccard similarity)"
        result["scores"]    = {
            "tag_match":   round(jaccard_s, 4),
            "popularity":  round(float(row["popularity_score"]), 4),
        }
        result["reasoning"] = [
            f"Your tags: {', '.join(sorted(valid_set))}",
            f"Matched: {', '.join(shared) if shared else 'none'} — Jaccard {round(jaccard_s*100)}%",
            f"Popularity score: {round(float(row['popularity_score']), 2)}",
        ]
    else:
        result["algorithm"] = "Popularity-based fallback"
        result["scores"]    = {"popularity_score": round(float(row["popularity_score"]), 4)}
        result["reasoning"] = [
            "No profile available — ranked by popularity.",
            f"Score: {round(float(row['popularity_score']), 2)} (0.6 × rating + 0.4 × log review count)",
        ]

    return result


# ─── Model stats ──────────────────────────────────────────────────────────────
def get_model_stats():
    if df_unique_menu is None:
        return {"error": "Model not loaded."}
    return {
        "unique_menus":        int(len(df_unique_menu)),
        "total_records":       int(len(df_final)) if df_final is not None else 0,
        "cities":              int(df_unique_menu["city_name"].nunique()),
        "countries":           int(df_unique_menu["country_name"].nunique()) if "country_name" in df_unique_menu.columns else 0,
        "tfidf_features":      int(tfidf_matrix.shape[1]),
        "flavor_tags":         len(VALID_TAGS),
        "cosine_matrix_shape": list(cosine_sim_matrix.shape),
        "hybrid_weights":      {"tfidf": TFIDF_WEIGHT, "tag": TAG_WEIGHT},
        "model_source":        _model_source,
        "model_version":       "v2.1 — supports 3 separate PKL or bundle",
        "extra_features":      {
            "has_sentiment_score": "sentiment_score" in df_unique_menu.columns,
            "has_cluster":         "cluster" in df_unique_menu.columns,
            "has_clean_description": "clean_description" in df_unique_menu.columns,
        },
    }


# ─── Utility builders ─────────────────────────────────────────────────────────
def _build_menu(row, **extra):
    """Build a menu response dict from a df row + extra AI score fields."""
    d = {
        "menu_name":         row["menu_name"],
        "menu_category":     row["menu_category"],
        "menu_description":  row.get("menu_description", ""),
        "menu_image_url":    row.get("menu_image_url", ""),
        "menu_avg_rating":   float(row.get("menu_avg_rating", 0)),
        "menu_review_count": int(row.get("menu_review_count", 0)),
        "flavor_tags":       row.get("flavor_tags", []),
        "city_name":         row.get("city_name", ""),
        "country_name":      row.get("country_name", ""),
        "currency_code":     row.get("currency_code", ""),
        "currency_symbol":   row.get("currency_symbol", ""),
    }
    d.update(extra)
    return d


# ─── Utility query functions ──────────────────────────────────────────────────
def get_available_cities():
    if df_unique_menu is None:
        return []
    cols = [c for c in ["city_name", "country_name", "currency_code", "currency_symbol"]
            if c in df_unique_menu.columns]
    return df_unique_menu[cols].drop_duplicates().to_dict(orient="records")

def get_menu_detail(menu_name, city_name):
    if df_final is None:
        return {"error": "Model not loaded."}
    mask = ((df_final["menu_name"].str.lower() == menu_name.lower()) &
            (df_final["city_name"].str.lower() == city_name.lower()))
    data = df_final[mask]
    if data.empty:
        return {"error": f"Menu '{menu_name}' not found in '{city_name}'."}
    first = data.iloc[0]
    merchants = [{
        "merchant_name":         r["merchant_name"],
        "merchant_avg_rating":   float(r.get("merchant_avg_rating", 0)),
        "merchant_review_count": int(r.get("merchant_review_count", 0)),
        "merchant_address":      r.get("merchant_address", ""),
        "price_min":             float(r.get("price_min", 0)),
        "price_max":             float(r.get("price_max", 0)),
        "opening_time":          str(r.get("opening_time", "")),
        "closing_time":          str(r.get("closing_time", "")),
    } for _, r in data.iterrows()]
    return {
        **_build_menu(first),
        "merchants": merchants,
        "total_merchants": len(merchants),
        "popularity_score": round(float(first.get("popularity_score", 0)), 4),
    }

def get_all_menus():
    if df_unique_menu is None:
        return []
    return (df_unique_menu[["menu_name", "menu_category", "city_name", "country_name"]]
            .drop_duplicates().sort_values("menu_name").to_dict(orient="records"))

def search_menus(query):
    if df_unique_menu is None:
        return []
    r = df_unique_menu[df_unique_menu["menu_name"].str.contains(query, case=False, na=False)]
    return (r[["menu_name", "menu_category", "city_name", "country_name"]]
            .drop_duplicates().sort_values("menu_name").to_dict(orient="records"))

def get_all_merchants():
    if df_final is None:
        return []
    return (df_final[["merchant_name", "city_name", "country_name"]]
            .drop_duplicates().sort_values("merchant_name").to_dict(orient="records"))

def get_available_countries():
    if df_unique_menu is None:
        return []
    return df_unique_menu["country_name"].drop_duplicates().sort_values().tolist()


# ─── Filter endpoint ──────────────────────────────────────────────────────────
def get_filtered_menus(
    city: str,
    categories: list = None,
    price_tier: str = None,     # "budget" | "mid" | "premium" | None
    top_n: int = 30,
):
    """
    Filter menus by category and/or price tier (relative to city).

    Price tiers are city-relative percentiles:
      budget  → bottom 33%
      mid     → 33–66%
      premium → top 33%

    This makes filters work across all currencies without conversion.
    """
    if df_final is None:
        return {"error": "Model not loaded."}

    city_mask = df_final["city_name"].str.lower() == city.lower()
    city_data = df_final[city_mask].copy()
    if city_data.empty:
        return {"error": f"City '{city}' not found."}

    # ── Category filter ───────────────────────────────────────────────────────
    if categories:
        norm_cats = [c.strip().title() for c in categories]
        city_data = city_data[city_data["menu_category"].isin(norm_cats)]

    # ── Price tier filter (city-relative percentile) ──────────────────────────
    if price_tier and price_tier.lower() != "all":
        city_data["avg_price"] = (
            city_data["price_min"].fillna(0) + city_data["price_max"].fillna(0)
        ) / 2

        # Use the full city data (before category filter) for percentile base
        full_city   = df_final[city_mask].copy()
        full_city["avg_price"] = (
            full_city["price_min"].fillna(0) + full_city["price_max"].fillna(0)
        ) / 2
        prices = full_city["avg_price"].dropna()

        p33 = float(np.percentile(prices, 33))
        p66 = float(np.percentile(prices, 66))

        tier = price_tier.lower()
        if tier == "budget":
            city_data = city_data[city_data["avg_price"] <= p33]
        elif tier == "mid":
            city_data = city_data[
                (city_data["avg_price"] > p33) & (city_data["avg_price"] <= p66)
            ]
        elif tier == "premium":
            city_data = city_data[city_data["avg_price"] > p66]

    if city_data.empty:
        return []

    # Sort by popularity then deduplicate
    result_data = (
        city_data
        .sort_values("popularity_score", ascending=False)
        .drop_duplicates("menu_name")
        .head(top_n)
    )

    results = []
    for _, row in result_data.iterrows():
        results.append({
            "menu_name":         row["menu_name"],
            "menu_category":     row["menu_category"],
            "menu_description":  row.get("menu_description", ""),
            "menu_image_url":    row.get("menu_image_url", ""),
            "menu_avg_rating":   float(row.get("menu_avg_rating", 0)),
            "menu_review_count": int(row.get("menu_review_count", 0)),
            "flavor_tags":       row.get("flavor_tags", []),
            "city_name":         row["city_name"],
            "country_name":      row.get("country_name", ""),
            "currency_code":     row.get("currency_code", ""),
            "currency_symbol":   row.get("currency_symbol", ""),
            "price_min":         float(row.get("price_min", 0)),
            "price_max":         float(row.get("price_max", 0)),
            "popularity_score":  round(float(row.get("popularity_score", 0)), 4),
        })
    return results


def get_city_filter_meta(city: str):
    """
    Returns filter metadata for a city:
    - available categories (with counts)
    - price tier thresholds in local currency
    """
    if df_final is None:
        return {"error": "Model not loaded."}

    city_mask = df_final["city_name"].str.lower() == city.lower()
    city_data = df_final[city_mask]
    if city_data.empty:
        return {"error": f"City '{city}' not found."}

    # Category counts
    cat_counts = (
        city_data.drop_duplicates("menu_name")["menu_category"]
        .value_counts()
        .to_dict()
    )

    # Price tiers
    city_data = city_data.copy()
    city_data["avg_price"] = (
        city_data["price_min"].fillna(0) + city_data["price_max"].fillna(0)
    ) / 2
    prices = city_data["avg_price"].dropna()
    p33 = float(np.percentile(prices, 33))
    p66 = float(np.percentile(prices, 66))
    sym = city_data["currency_symbol"].iloc[0] if not city_data.empty else ""

    return {
        "categories":    sorted(cat_counts.keys()),
        "category_counts": cat_counts,
        "price_tiers": {
            "budget":  {"label": f"Under {sym}{p33:,.0f}", "max": p33},
            "mid":     {"label": f"{sym}{p33:,.0f} – {sym}{p66:,.0f}", "min": p33, "max": p66},
            "premium": {"label": f"Over {sym}{p66:,.0f}", "min": p66},
        },
        "currency_symbol": sym,
    }
