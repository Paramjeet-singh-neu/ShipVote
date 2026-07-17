# ShipVote

A **cohort project-management platform** for the Hult Summer Pilot (Week 1). ShipVote combines a shared Supabase-backed PM baseline (accounts, projects, tasks, assignments, status workflows) with a motivation layer that makes progress visible and celebrating ships feel good.

**Live demo:** [https://ship-vote-three.vercel.app/](https://ship-vote-three.vercel.app/)  
**Repository:** [https://github.com/Paramjeet-singh-neu/ShipVote](https://github.com/Paramjeet-singh-neu/ShipVote)

---

## What it does

ShipVote gives the cohort:

1. **Shared workspace** — sign up, create projects, assign tasks, move work through To do → In progress → Done, filter by project/status/assignee
2. **Motivation layer** — commitment wall, ship feed + kudos, collective progress, daily tech fact, daily brain break, Ship Room

Identity for the shared PM layer is real email/password auth. The Board still includes demo crew avatars for the weekly ship/vote cycle.

---

## Features

### Projects & tasks (ballot baseline)

- Open email/password signup (supports 30+ accounts)
- Create / edit / archive projects
- Create tasks with title, description, status, assignee
- Status workflow: `todo` → `in_progress` → `done`
- Assign tasks to any registered member
- Filter task list by project, status, and assignee
- Data persists in Supabase across refresh and redeploy

### Board (motivation + weekly ships)

- Theme banner, deadlines, AI tip (optional)
- Collective progress bar
- Daily tech fact + encouragement
- Daily Brain Break puzzle
- Commitment wall
- Ship feed (docked ships + completed tasks) with kudos
- Dock-your-ship submission flow for weekly builds

### Ship Room / Feedback / Leaderboard / Friday Demo / Admin

Motivation analytics, voting UI (voting phase only), leaderboard, presentation mode, and admin schedule/announcement controls.

---

## Tech stack

| Layer | Choice |
|--|--|
| UI | React 19, Vite 8, JSX, inline styles + CSS variables |
| Shared data | Supabase Auth + Postgres (`profiles`, `projects`, `tasks`) |
| Motivation data | `localStorage` (`shipvote_local`) |
| Icons | Tabler Icons webfont |
| Deploy | Vercel / Netlify |

---

## Setup (fresh clone)

1. Clone the repo
2. `npm install`
3. Copy `.env.example` → `.env.local` and set:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY` (publishable or legacy anon key)
4. In Supabase SQL Editor, run `supabase/schema.sql`
5. Auth → Providers → Email → disable **Confirm email**
6. `npm run dev` → http://localhost:5173
7. Sign up → **Projects** → create a project + tasks

```bash
npm run build    # production build → dist/
npm run preview  # preview production build locally
```

### Vercel env vars

Set the same `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the Vercel project, then redeploy.

---

## Motivation / engagement design

- Progress is visible without feeling like surveillance
- Completing a shared task posts into the Ship Feed
- Kudos (🔥 👏 🚀) are mid-week relatedness; numeric ratings stay gated to voting phase
- Daily tech fact + encouragement and Brain Break give a healthy reset when blocked
- Ship Room focuses on harbor momentum and crew dispatch, not manager dashboards

---

## Known limitations

- Motivation surfaces (commitments, kudos, brain-break streaks, ship logs) are still browser-local; the PM baseline is shared via Supabase
- Board demo crew avatars are separate from Supabase account identity
- No email reminders / notifications yet
- Optional Anthropic key is browser-stored for tips/summaries only
- No automated E2E test suite yet

---

## Agent usage

See [`AGENTS.md`](AGENTS.md). Cursor agents were used for feature implementation, Supabase wiring, motivation mechanics, and submission prep. Product decisions, eligibility checks, and verification were directed manually.

---

## Author

Paramjeet Singh (`@paramjeet-singh-neu`) — Summer Pilot 2026 · Cohort 65 · Week 1 PM Tool
