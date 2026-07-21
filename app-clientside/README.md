# Global Bite — Frontend

AI-powered travel culinary discovery platform. This frontend consumes the
Global Bite FastAPI backend and provides a personalized food search experience
for explorers.

## Stack

- **Next.js 15** (App Router) + **TypeScript**
- **Tailwind CSS** (custom design token system)
- **TanStack Query** — server data caching & state (metadata + recommendations)
- **Zustand** (persist) — user preferences across sessions
- **lucide-react** — icons

## Running Locally

> Prerequisites: Node.js 18.18+ (20+ recommended) and the FastAPI backend running at `http://localhost:8000`.

```bash
# 1. Install dependencies
npm install

# 2. Set up environment
cp .env.local.example .env.local
# (adjust NEXT_PUBLIC_API_URL if the backend is hosted at a different address)

# 3. Start development mode
npm run dev
# open http://localhost:3000

# Build & production
npm run build
npm run start
```

### Recommendation mode selection logic

As per the brief, the mode is selected automatically:

1. Favorite foods exist → **Cross-City**
2. Else, taste preferences exist → **Taste-based (by-tags)**
3. Else → **Most popular (top)**

The active mode is always displayed in the UI on the `/recommend` page.

### Authentication notes

The endpoint list in the brief does not include `/auth` routes. Therefore, authentication
is implemented as an **abstracted client layer** (`lib/auth/auth-context.tsx`)
that stores sessions in `localStorage`, keeping the entire flow fully functional today.

When the backend provides real endpoints, simply replace the `authProvider` body with
`apiRequest` calls (e.g. `POST /api/auth/login`) — the rest of the application remains unchanged.

### Persistence

`localStorage` (via Zustand persist) stores: taste profile, selected tags,
favorite foods, last destination, and recommendation history.