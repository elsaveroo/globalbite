"""
database.py — SQLite via aiosqlite
===================================
Stores: users, user_favorites, user_preferences
"""

import aiosqlite
import os

DB_PATH = os.environ.get("DB_PATH", "globalbite.db")

CREATE_TABLES = """
PRAGMA journal_mode=WAL;
PRAGMA foreign_keys=ON;
PRAGMA busy_timeout=5000;

CREATE TABLE IF NOT EXISTS users (
    id          TEXT PRIMARY KEY,
    name        TEXT NOT NULL,
    email       TEXT NOT NULL UNIQUE,
    password    TEXT NOT NULL,
    created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS user_favorites (
    id          TEXT PRIMARY KEY,
    user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    menu_name   TEXT NOT NULL,
    added_at    TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(user_id, menu_name)
);

CREATE TABLE IF NOT EXISTS user_preferences (
    user_id         TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    taste_tags      TEXT NOT NULL DEFAULT '[]',
    destination     TEXT,
    onboarding_at   TEXT,
    updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
);
"""

async def get_db() -> aiosqlite.Connection:
    db = await aiosqlite.connect(DB_PATH)
    db.row_factory = aiosqlite.Row
    await db.executescript(CREATE_TABLES)
    return db

async def init_db():
    db = await get_db()
    await db.close()
    print(f"✅ Database initialized at {DB_PATH}")
