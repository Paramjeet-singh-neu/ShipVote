# ShipVote

A browser-based **cohort PM tool** for tracking weekly ships, running voting, and prepping Friday demos — built as the Cohort 1 **Week 1: PM Tool** project. Everything runs client-side with no backend, no auth, and no database.

**Live demo:** [https://ship-vote-three.vercel.app/](https://ship-vote-three.vercel.app/)  
**Repository:** [https://github.com/Paramjeet-singh-neu/ShipVote](https://github.com/Paramjeet-singh-neu/ShipVote)

---

## What it does

ShipVote gives an eight-person cohort a single place to see **who shipped what each week**, **rate builds**, **pick a winner**, and **prep for Friday voting calls** — without feeling like surveillance. Progress is voluntary and celebratory (ship logs, momentum charts, crew dispatch emails), not manager dashboards.

Because there is no login, you **switch identity by clicking avatars** in the sidebar. The full weekly cycle (submit → vote → close → next week) works in one browser tab by switching between members.

---

## Features

### Board (default view)

- **Theme banner** for the current cohort week (six themes: PM Tool, Comms Platform, Vibe Marketing, etc.) with description and countdown timers for submit and voting deadlines
- **AI motivational tip** during submit phase (Anthropic API, cached per week; fallback copy without a key)
- **Dock your ship** submission form with **required PR URL** and **live URL** for cohort entry, plus optional repo link and AI-generated summary (tldr, tags, impact, type)
- **Submission cards** in a responsive grid: expand for full description, impact, comments, and **PR / Live / Repo** links
- **Stat chips:** docked count, still building, average score
- **“Still in the lab”** row for members who have not submitted yet

### Feedback

- Locked during submit phase; opens when voting starts
- **10-block rating widget** with hover colors and optional comments
- Submissions sorted by average rating; cannot rate your own ship
- **Mark week winner** when phase is closed (toggle on/off)

### Leaderboard

- **This week** — browse past weeks, medals for top 3, trophy for winner
- **All-time** — aggregated ratings across closed weeks

### Ship Room (Reports / PM layer)

Motivation-first analytics, not tracking:

- **Ship Room hero** — cohort docked %, dynamic encouragement copy
- **Ship log** — voluntary “what did you move forward today?” feed for the crew
- **Harbor momentum** — ships landing Mon→Thu (chart + builder grid)
- **Your build list** — per-member tasks with progress bar; **shareable win line** when you check a task off
- **Crew dispatch** — plain-text status email preview (submitted, still building, standouts, ship logs) with copy-to-clipboard

### Friday Demo (presentation mode)

- Full-screen walkthrough of submissions
- Progress strip to jump between slides
- Live rating panel with 10-block rater during voting phase

### Admin

- Simulated cohort emails (welcome, submit reminder, voting open, results) with log
- Editable submit/vote deadlines and schedule presets
- Force phase: submit / voting / closed
- Cohort week theme picker (6 weeks)
- Announcements CRUD (info, warning, success, reminder)
- Optional **Anthropic API key** for AI tips and submission summaries

### Everywhere

- **Announcements bar** (up to two, dismiss per session)
- **Social profiles** — click any avatar to edit bio and links (stored in `localStorage`)
- **Mobile** — bottom tab bar under 640px; independent scroll for sidebar and main content
- **Light/dark** via system preference and CSS variables

---

## Tech stack

| | |
|--|--|
| UI | React 19, Vite 8, JSX |
| Persistence | `localStorage` (`shipvote_local`, active user, optional API key) |
| Icons | [Tabler Icons](https://tabler-icons.io/) webfont (CDN) |
| Styling | Inline styles only; CSS variables for theme |
| AI (optional) | Anthropic Messages API (`claude-sonnet-4-20250514`) via `fetch` |
| Deploy | Vercel ([`vercel.json`](vercel.json)) or Netlify ([`netlify.toml`](netlify.toml)) |

No Supabase, no GitHub OAuth, no edge functions, no real email delivery.

---

## Run locally

```bash
git clone https://github.com/Paramjeet-singh-neu/ShipVote.git
cd ShipVote
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). Click different avatars in the sidebar to act as different cohort members.

```bash
npm run build    # production build → dist/
npm run preview  # preview production build locally
```

---

## Cohort entry (PR + live URL)

To complete the project requirement:

1. **Pull request** — [open or link your PR](https://github.com/Paramjeet-singh-neu/ShipVote) on GitHub.
2. **Live URL** — [https://ship-vote-three.vercel.app/](https://ship-vote-three.vercel.app/) for cohort testing.

On the **Board**, pick your avatar → **Dock your ship** → paste both URLs → **Submit entry**.

---

## Optional: AI features

In **Admin**, add an Anthropic API key (stored only in your browser). Used for:

- One motivational tip on the Board during submit phase (cached per week)
- Submission summaries on dock (tldr, tags, impact, type)

The app works fully without a key using sensible fallbacks.

**Security note:** The API key is saved in `localStorage` and sent from the browser directly to Anthropic. Use a **personal or throwaway key** for this demo only — never a production or shared team key. A production app would proxy requests through a backend.

---

## Data & reset

All state lives under `shipvote_local` in `localStorage`. Clear site data in the browser to reset the prototype.

---

## Author

Paramjeet Singh — Cohort 1, Week 1 PM Tool (`ShipVote`)
