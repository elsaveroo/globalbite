"""
routers/auth_router.py
=======================
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me
PUT  /api/auth/me
"""

import asyncio
import uuid
from datetime import datetime, timezone
from typing import Optional  # ← fix: import di sini dulu

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr, field_validator
import aiosqlite

from database import get_db
from auth import create_token, get_current_user, hash_password, verify_password

router = APIRouter(prefix="/api/auth", tags=["auth"])

# ── Schemas ───────────────────────────────────────────────────────────────────
class RegisterBody(BaseModel):
    name: str
    email: EmailStr
    password: str

    @field_validator("name")
    @classmethod
    def name_not_empty(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("Name is required.")
        return v

    @field_validator("password")
    @classmethod
    def password_length(cls, v: str) -> str:
        if len(v) < 6:
            raise ValueError("Password must be at least 6 characters.")
        return v

class LoginBody(BaseModel):
    email: EmailStr
    password: str

class UpdateProfileBody(BaseModel):
    name: Optional[str] = None

# ── Endpoints ─────────────────────────────────────────────────────────────────
@router.post("/register", status_code=status.HTTP_201_CREATED)
async def register(body: RegisterBody):
    email = body.email.strip().lower()
    db: aiosqlite.Connection = await get_db()
    try:
        async with db.execute("SELECT id FROM users WHERE email = ?", (email,)) as cur:
            if await cur.fetchone():
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="This email is already registered. Try signing in instead.",
                )
        user_id = str(uuid.uuid4())
        # bcrypt is CPU-bound and synchronous — running it directly here would
        # block the whole async event loop (~200-300ms per call), stalling
        # every other in-flight request. asyncio.to_thread offloads it to a
        # worker thread so the loop keeps serving other requests concurrently.
        hashed  = await asyncio.to_thread(hash_password, body.password)
        now     = datetime.now(timezone.utc).isoformat()

        await db.execute(
            "INSERT INTO users (id, name, email, password, created_at) VALUES (?,?,?,?,?)",
            (user_id, body.name.strip(), email, hashed, now),
        )
        await db.execute(
            "INSERT INTO user_preferences (user_id, taste_tags, updated_at) VALUES (?,?,?)",
            (user_id, "[]", now),
        )
        await db.commit()

        token = create_token(user_id, email, body.name.strip())
        return {
            "token": token,
            "user": {"id": user_id, "name": body.name.strip(), "email": email},
        }
    finally:
        await db.close()


@router.post("/login")
async def login(body: LoginBody):
    email = body.email.strip().lower()
    db: aiosqlite.Connection = await get_db()
    try:
        async with db.execute(
            "SELECT id, name, email, password FROM users WHERE email = ?", (email,)
        ) as cur:
            row = await cur.fetchone()
        if not row or not await asyncio.to_thread(verify_password, body.password, row["password"]):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect email or password.",
            )
        token = create_token(row["id"], row["email"], row["name"])
        return {
            "token": token,
            "user": {"id": row["id"], "name": row["name"], "email": row["email"]},
        }
    finally:
        await db.close()


@router.get("/me")
async def me(current_user: dict = Depends(get_current_user)):
    db: aiosqlite.Connection = await get_db()
    try:
        async with db.execute(
            "SELECT id, name, email, created_at FROM users WHERE id = ?",
            (current_user["id"],),
        ) as cur:
            row = await cur.fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="User not found.")
        return dict(row)
    finally:
        await db.close()


@router.put("/me")
async def update_me(
    body: UpdateProfileBody,
    current_user: dict = Depends(get_current_user),
):
    db: aiosqlite.Connection = await get_db()
    try:
        if body.name:
            await db.execute(
                "UPDATE users SET name = ? WHERE id = ?",
                (body.name.strip(), current_user["id"]),
            )
            await db.commit()
        async with db.execute(
            "SELECT id, name, email FROM users WHERE id = ?", (current_user["id"],)
        ) as cur:
            row = await cur.fetchone()
        return dict(row)
    finally:
        await db.close()
