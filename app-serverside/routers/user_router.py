"""
routers/user_router.py
========================
GET  /api/user/preferences
PUT  /api/user/preferences
GET  /api/user/favorites
POST /api/user/favorites
DELETE /api/user/favorites/{menu_name}
"""

import json
import uuid
from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
import aiosqlite

from database import get_db
from auth import get_current_user

router = APIRouter(prefix="/api/user", tags=["user"])

# ── Schemas ───────────────────────────────────────────────────────────────────
class PreferencesBody(BaseModel):
    taste_tags: Optional[List[str]] = None
    destination: Optional[dict]     = None
    onboarding_completed: Optional[bool] = None

class FavoriteBody(BaseModel):
    menu_name: str

# ── Preferences ───────────────────────────────────────────────────────────────
@router.get("/preferences")
async def get_preferences(current_user: dict = Depends(get_current_user)):
    db: aiosqlite.Connection = await get_db()
    try:
        async with db.execute(
            "SELECT taste_tags, destination, onboarding_at FROM user_preferences WHERE user_id = ?",
            (current_user["id"],),
        ) as cur:
            row = await cur.fetchone()
        if not row:
            return {"taste_tags": [], "destination": None, "onboarding_at": None}
        return {
            "taste_tags":    json.loads(row["taste_tags"] or "[]"),
            "destination":   json.loads(row["destination"]) if row["destination"] else None,
            "onboarding_at": row["onboarding_at"],
        }
    finally:
        await db.close()


@router.put("/preferences")
async def update_preferences(body: PreferencesBody, current_user: dict = Depends(get_current_user)):
    db: aiosqlite.Connection = await get_db()
    try:
        now = datetime.now(timezone.utc).isoformat()

        # Build partial update
        fields, values = [], []
        if body.taste_tags is not None:
            fields.append("taste_tags = ?")
            values.append(json.dumps(body.taste_tags))
        if body.destination is not None:
            fields.append("destination = ?")
            values.append(json.dumps(body.destination))
        if body.onboarding_completed:
            fields.append("onboarding_at = ?")
            values.append(now)

        fields.append("updated_at = ?")
        values.append(now)
        values.append(current_user["id"])

        if len(fields) > 1:  # at least one real field + updated_at
            await db.execute(
                f"UPDATE user_preferences SET {', '.join(fields)} WHERE user_id = ?",
                tuple(values),
            )
            await db.commit()

        # Return updated prefs
        async with db.execute(
            "SELECT taste_tags, destination, onboarding_at FROM user_preferences WHERE user_id = ?",
            (current_user["id"],),
        ) as cur:
            row = await cur.fetchone()

        return {
            "taste_tags":    json.loads(row["taste_tags"] or "[]"),
            "destination":   json.loads(row["destination"]) if row["destination"] else None,
            "onboarding_at": row["onboarding_at"],
        }
    finally:
        await db.close()


# ── Favorites ─────────────────────────────────────────────────────────────────
@router.get("/favorites")
async def get_favorites(current_user: dict = Depends(get_current_user)):
    db: aiosqlite.Connection = await get_db()
    try:
        async with db.execute(
            "SELECT menu_name, added_at FROM user_favorites WHERE user_id = ? ORDER BY added_at DESC",
            (current_user["id"],),
        ) as cur:
            rows = await cur.fetchall()
        return {"favorites": [dict(r) for r in rows]}
    finally:
        await db.close()


@router.post("/favorites", status_code=201)
async def add_favorite(body: FavoriteBody, current_user: dict = Depends(get_current_user)):
    db: aiosqlite.Connection = await get_db()
    try:
        fav_id = str(uuid.uuid4())
        now    = datetime.now(timezone.utc).isoformat()
        try:
            await db.execute(
                "INSERT INTO user_favorites (id, user_id, menu_name, added_at) VALUES (?,?,?,?)",
                (fav_id, current_user["id"], body.menu_name, now),
            )
            await db.commit()
        except aiosqlite.IntegrityError:
            pass  # already favorited — idempotent
        return {"menu_name": body.menu_name, "added_at": now}
    finally:
        await db.close()


@router.delete("/favorites/{menu_name}", status_code=200)
async def remove_favorite(menu_name: str, current_user: dict = Depends(get_current_user)):
    db: aiosqlite.Connection = await get_db()
    try:
        await db.execute(
            "DELETE FROM user_favorites WHERE user_id = ? AND menu_name = ?",
            (current_user["id"], menu_name),
        )
        await db.commit()
        return {"removed": menu_name}
    finally:
        await db.close()
