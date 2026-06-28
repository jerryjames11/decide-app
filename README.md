# Decide!

A small decision-making app with four tools: a places-search wheel (Random), a mood-based
suggestion picker (Mood), a streak/history tracker (Streaks), and a quick typed-or-spoken
picker (Voice).

## Stack

- Next.js (App Router) + TypeScript + Tailwind v4
- Supabase (Postgres) for decision history — drives the streak counter
- Google Places API (New) for the Random tab's category search — called server-side only

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Environment variables

Confirm `.env.local` has:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_xxxxx
GOOGLE_PLACES_API_KEY=your_google_places_key
```

The Supabase URL and publishable key are safe to expose in the browser (that's their
purpose). The Google Places key is **server-side only** — it's read inside
`src/app/api/places/route.ts` and is never sent to the browser. Do not prefix it with
`NEXT_PUBLIC_`.

### 3. Database setup

In the Supabase dashboard, go to **SQL Editor → New query**, paste the contents of
`supabase/migration.sql`, and run it. This creates the `decisions` table that powers
history and streaks.

**Note on access control:** this schema has no `user_id` column and its Row Level
Security policies allow public read/insert using the publishable key. That's fine for
personal, single-user use, but it means if you ever share the deployed URL with other
people, everyone shares one history/streak. Revisit this (e.g. add Supabase Auth +
a `user_id` column) before treating this as multi-user.

### 4. Google Places API key

1. Create a project at console.cloud.google.com
2. Enable **Places API (New)** under APIs & Services → Library
3. Create an API key under APIs & Services → Credentials
4. Restrict it to **Places API (New)** under API restrictions
5. Enable billing on the project (required even for free-tier usage)

### 5. Run locally

```bash
npm run dev
```

Visit http://localhost:3000.

### 6. Deploy

This deploys to Vercel the same way as any Next.js project:

```bash
vercel
```

Add the same three environment variables in the Vercel project settings
(Settings → Environment Variables) before deploying, or the build will work but
API calls will fail at runtime.

## Project structure

```
src/
  app/
    page.tsx              — main page, tab switching
    api/places/route.ts   — server-side Google Places proxy
  components/
    RandomTab.tsx          — category search + wheel
    MoodTab.tsx             — mood-based suggestions
    StreaksTab.tsx          — streak counter + history feed
    VoiceTab.tsx             — typed/spoken quick picker
    Wheel.tsx                — spinning-indicator wheel widget
    ui.tsx                    — shared Card/Chip/Button primitives
  hooks/
    useDecisions.ts          — Supabase-backed history + streak calculation
    useGeolocation.ts        — browser geolocation with manual fallback
  lib/
    supabaseClient.ts         — Supabase browser client
supabase/
  migration.sql                — run once in Supabase SQL Editor
```

## Known limitations

- Voice input (Web Speech API) works reliably in Chrome/Edge; Safari support is
  inconsistent and Firefox doesn't support it at all — the mic button disables itself
  gracefully when unsupported.
- The places search radius caps at the values Google supports well for Text Search
  (1/3/5/10 mi presets); very large radii (>30mi) may return less relevant results
  since Text Search biases rather than strictly filters by distance.
- No authentication — see the access control note above.
