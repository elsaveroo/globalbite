"""
main.py — Global Bite FastAPI Application
==========================================
Endpoints:
  Auth       : POST /api/auth/register, /api/auth/login, GET /api/auth/me
  User       : GET/PUT /api/user/preferences, GET/POST/DELETE /api/user/favorites
  Recommend  : GET /api/recommend/cross-city, /by-tags, /top, /similar, /explain
  Data       : GET /api/menus, /api/menus/search, /api/menu/detail
               GET /api/cities, /api/countries, /api/tags, /api/merchants
  Model      : GET /api/model/stats
"""

from contextlib import asynccontextmanager
from fastapi import FastAPI, Query, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Optional

from database import init_db
from routers.auth_router import router as auth_router
from routers.user_router  import router as user_router
import recommender

@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()   # create tables on startup
    yield

app = FastAPI(
    title="Global Bite API",
    description=(
        "AI-powered food recommendation API. "
        "Auth uses JWT (Bearer token). "
        "Recommendation uses TF-IDF + Jaccard hybrid scoring."
    ),
    version="2.1.0",
    lifespan=lifespan,
)

# ── CORS ─────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ───────────────────────────────────────────────────────────────────
app.include_router(auth_router)
app.include_router(user_router)

# ── Health ────────────────────────────────────────────────────────────────────
@app.get("/", tags=["health"])
def root():
    menus = len(recommender.df_unique_menu) if recommender.df_unique_menu is not None else 0
    return {
        "status":     "active",
        "version":    "2.1.0",
        "menus":      menus,
        "tfidf_feat": int(recommender.tfidf_matrix.shape[1]) if recommender.tfidf_matrix is not None else 0,
        "docs":       "/docs",
    }

# ── Recommendation endpoints ──────────────────────────────────────────────────
@app.get("/api/recommend/cross-city", tags=["recommend"])
def cross_city(
    liked: List[str] = Query(..., description="Saved dish names"),
    city:  str       = Query(..., description="Target city"),
    n:     int       = Query(9,   description="Number of results"),
):
    """
    Cross-city recommendation — builds a taste vector from liked dishes
    and finds nearest matches in the target city.
    """
    res = recommender.recommend_cross_city(liked, city, top_n=n)
    if isinstance(res, dict) and "error" in res:
        raise HTTPException(400, res["error"])
    return res

@app.get("/api/recommend/by-tags", tags=["recommend"])
def by_tags(
    tags: List[str] = Query(..., description="Flavor preference tags"),
    city: str       = Query(..., description="Target city"),
    n:    int       = Query(9),
):
    """Tag-based recommendation for new users."""
    res = recommender.recommend_by_tags(tags, city, top_n=n)
    if isinstance(res, dict) and "error" in res:
        raise HTTPException(400, res["error"])
    return res

@app.get("/api/recommend/top", tags=["recommend"])
def top_popular(
    city: str = Query(..., description="City name"),
    n:    int = Query(9),
):
    """Popularity-ranked dishes (fallback when no profile)."""
    res = recommender.get_top_by_city(city, top_n=n)
    if isinstance(res, dict) and "error" in res:
        raise HTTPException(400, res["error"])
    return res

@app.get("/api/recommend/similar", tags=["recommend"])
def similar(
    menu: str = Query(..., description="Source dish name"),
    n:    int = Query(6),
):
    """Content-based similar dishes using TF-IDF cosine similarity."""
    res = recommender.get_similar_menus(menu, top_n=n)
    if isinstance(res, dict) and "error" in res:
        raise HTTPException(400, res["error"])
    return res

@app.get("/api/recommend/explain", tags=["recommend"])
def explain(
    menu:  str                    = Query(...),
    liked: Optional[List[str]]    = Query(None),
    tags:  Optional[List[str]]    = Query(None),
):
    """AI explainability — why was this dish recommended?"""
    res = recommender.explain_recommendation(menu, liked_menus=liked, user_tags=tags)
    if isinstance(res, dict) and "error" in res:
        raise HTTPException(400, res["error"])
    return res

# ── Data endpoints ────────────────────────────────────────────────────────────
@app.get("/api/menus", tags=["data"])
def all_menus():
    menus = recommender.get_all_menus()
    return {"total": len(menus), "menus": menus}

@app.get("/api/menus/search", tags=["data"])
def search_menus(q: str = Query(..., min_length=1)):
    menus = recommender.search_menus(q)
    return {"total": len(menus), "menus": menus}

@app.get("/api/menu/detail", tags=["data"])
def menu_detail(
    menu: str = Query(...),
    city: str = Query(...),
):
    res = recommender.get_menu_detail(menu, city)
    if isinstance(res, dict) and "error" in res:
        raise HTTPException(404, res["error"])
    return res

@app.get("/api/cities", tags=["data"])
def cities():
    data = recommender.get_available_cities()
    return {"total": len(data), "cities": data}

@app.get("/api/countries", tags=["data"])
def countries():
    data = recommender.get_available_countries()
    return {"total": len(data), "countries": data}

@app.get("/api/tags", tags=["data"])
def tags():
    return {"total": len(recommender.VALID_TAGS), "tags": recommender.VALID_TAGS}

@app.get("/api/merchants", tags=["data"])
def merchants():
    data = recommender.get_all_merchants()
    return {"total": len(data), "merchants": data}

@app.get("/api/model/stats", tags=["model"])
def model_stats():
    return recommender.get_model_stats()

# ── Filter endpoints ──────────────────────────────────────────────────────────
@app.get("/api/menus/filter", tags=["data"])
def filter_menus(
    city:       str              = Query(..., description="City name"),
    categories: Optional[List[str]] = Query(None, description="e.g. Main Course, Dessert"),
    price_tier: Optional[str]   = Query(None, description="budget | mid | premium"),
    n:          int              = Query(30),
):
    """
    Filter menus by category and/or price tier.
    Price tiers are city-relative (33rd/66th percentile) so they work across all currencies.
    """
    res = recommender.get_filtered_menus(city, categories=categories, price_tier=price_tier, top_n=n)
    if isinstance(res, dict) and "error" in res:
        raise HTTPException(400, res["error"])
    return res

@app.get("/api/menus/filter-meta", tags=["data"])
def filter_meta(city: str = Query(...)):
    """Returns available categories + price tier thresholds for a given city."""
    res = recommender.get_city_filter_meta(city)
    if isinstance(res, dict) and "error" in res:
        raise HTTPException(400, res["error"])
    return res
