# Trading Dashboard — Implementation Plan

## Tech Stack

| Layer | Tool | Why |
|-------|------|-----|
| Framework | Next.js 14 (App Router) | Full-stack — handles UI and API in one codebase |
| Database + Auth | Supabase | PostgreSQL + built-in auth + file storage for screenshots |
| Styling | Tailwind CSS + shadcn/ui | Dark professional UI components out of the box |
| Charts | Recharts | Performance charts (P&L curve, win rate, emotion correlation) |
| Hosting | Vercel | Free tier, auto-deploys from GitHub, no config needed |

---

## Database Schema (7 core tables)

- `playbook_setups` — named setups (rules, what to avoid, example screenshots)
- `market_prep` — daily pre-session game plan (levels, bias, readiness)
- `daily_journal` — daily entry (recap text, emotional state rating, date)
- `trades` — individual trades (R result, setup tag → playbook, notes, screenshot, linked to daily_journal)
- `best_opportunities` — one per day (screenshot, written explanation)
- `weekly_reviews` — weekly/monthly written reviews
- `goals` — personal growth targets + daily rules checklist items
- `daily_checklist_logs` — per-day log of which rules were followed

---

## Build Phases

### Phase 1 — Project Setup
- Initialize Next.js 14 app with TypeScript + Tailwind
- Install and configure shadcn/ui (dark theme)
- Set up Supabase client (database + storage)
- Create all database tables via Supabase SQL editor
- Set up email/password authentication

### Phase 2 — Layout & Navigation
- Sidebar with 7 tabs: Daily Journal, Best Opportunities, Performance, Playbook, Weekly Review, Goals, Market Prep
- Dark professional color scheme (inspired by Tradervue)
- Auth guard (redirect to login if not signed in)

### Phase 3 — Daily Journal Tab
- Form: add a trade (setup tag dropdown, R result, notes, chart screenshot upload)
- Form: end-of-day recap (written reflection + emotional state 1–10 rating)
- Day view: all trades for selected day + recap at bottom
- Navigate between days with a date picker

### Phase 4 — Best Opportunities Tab
- Form: log today's best opp (screenshot + written explanation)
- Historical list: all past best opps in a scrollable card grid

### Phase 5 — Playbook Tab
- Create a setup (name, written rules, what to avoid)
- Upload multiple example screenshots per setup
- Setup card shows live stats pulled from trade log (win rate, avg R, # of trades)

### Phase 6 — Performance / Stats Tab
- R-based cumulative P&L curve (line chart)
- Win rate + avg R broken down by setup (bar chart)
- Emotional state vs. R outcome correlation (scatter or grouped bar)
- Date range filter (weekly, monthly, all time)

### Phase 7 — Market Prep Tab
- Form: key levels for the day (text/list input)
- Bias/directional thesis (long / short / neutral + explanation)
- Mental & physical readiness check (1–10 slider + notes)
- Historical list of past prep entries

### Phase 8 — Goals & Accountability Tab
- Create personal growth targets (text + target date)
- Configure daily rules checklist items (set once, reused every day)
- Daily checklist: check off rules followed today
- Consistency streak: # of consecutive days all rules followed

### Phase 9 — Weekly / Monthly Review Tab
- Form: select week/month, write structured review (what worked, what didn't, focus for next period)
- Historical list of all past reviews

### Phase 10 — Deployment
- Push to GitHub (this repo)
- Connect repo to Vercel (one-click deploy)
- Set Supabase environment variables in Vercel dashboard
- Test full flow in production
