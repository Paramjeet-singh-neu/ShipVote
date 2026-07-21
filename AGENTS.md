# AGENTS.md — ShipVote

Guidance for coding agents working on this repo.

## Product intent

ShipVote is a cohort project-management platform for the Hult Summer Pilot Week 1 contest.

It has two layers:

1. **Shared PM baseline (Supabase)** — auth, projects, tasks, assignment, status workflow, filters
2. **Motivation layer (client)** — commitment wall, ship feed, kudos, collective progress, daily tech fact, daily brain break, Ship Room

Motivation should stay celebratory. Prefer progress visibility and next actions over surveillance.

## Stack

- React 19 + Vite 8 (JSX)
- Inline styles + CSS variables (light/dark via system preference)
- Tabler Icons webfont (CDN)
- Supabase Auth + Postgres for shared accounts/projects/tasks
- localStorage (`shipvote_local`) for motivation/demo features

## Required environment

Copy `.env.example` to `.env.local`:

```bash
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=your-publishable-or-anon-key
```

Never commit secret/service_role keys.

## Database setup

1. Run `supabase/schema.sql` in the Supabase SQL Editor
2. If upgrading an existing DB, also run `supabase/patch_production.sql`
3. Auth → Providers → Email → disable **Confirm email** for frictionless reviewer signup

## Commands

```bash
npm install
npm run dev
npm run build
npm run lint
```

## Architecture notes

- `src/lib/supabase.js` — Supabase client
- `src/lib/auth.jsx` — session + profile context (retries/upserts profile after signup)
- `src/PmView.jsx` — projects/tasks baseline with live refresh + onboarding
- `src/App.jsx` — Board, Feedback, Leaderboard, Admin, motivation surfaces
- `src/ReportsView.jsx` — Ship Room
- Completing a shared task (`status = done`) appends a Ship Feed activity entry
- Board demo personas are localStorage-only and labeled separately from auth identity

## Agent working rules

- Preserve ballot baseline: auth, projects, tasks, 3 statuses, assignment, filters, HTTPS deploy
- Prefer additive changes; do not rip out motivation features without cause
- Keep styling inline; do not introduce a CSS framework
- Document known limitations honestly in README / PR body
- Verify `npm run build` before claiming done
