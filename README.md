# ShipVote

Local-first cohort shipping + voting prototype (React, Vite). Week 1 theme: **PM Tool**.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:5173 — switch users via sidebar avatars (no login).

## Cohort deliverable

To complete the project entry you need:

1. **Pull request** — open a PR with your ShipVote / PM Tool code.
2. **Live URL** — deploy the built app so the cohort can test without cloning.

### Deploy (pick one)

**Vercel:** Import repo → Framework: Vite → Build: `npm run build` → Output: `dist` → Deploy.

**Netlify:** Connect repo — `netlify.toml` is included (`npm run build`, publish `dist`).

**Manual:** `npm run build` then upload the `dist/` folder to any static host.

### Submit your entry

On the Board, submit with:

- **PR URL** — link to your open/merged pull request
- **Live URL** — your deployed app for cohort testing

Both fields are required when docking your ship.

### Optional: AI features

Admin → Anthropic API key for submission summaries and board tips. Works without a key (fallback copy).

## Stack

- React 19 + Vite 8
- `localStorage` only (`shipvote_local`)
- Tabler Icons (CDN)
- Inline styles + CSS variables (light/dark)
