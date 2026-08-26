# Agent scorecard → Agent report builder — design spec

**Date:** 2026-08-26
**Status:** Approved design (pre-implementation)
**Target:** the **vanilla prototype** (`app.js`, `data.js`, `styles.css`) — the `/agents/[id]`-style
full-page view reached by clicking an agent row in the Operational-lens leaderboard.

## Goal

Replace the static agent scorecard (Category→Parameter→Checkpoint tree) with a **report builder**:
a manager sets filters, clicks **Generate report**, and gets KPI cards plus a tabbed, downloadable
table. All dummy data, deterministic (seeded by agent name) so it is stable across reloads.

## Decisions (from brainstorming)

- Flow: **persistent filter bar + gated results** (approach A). Filters stay visible; Generate
  reveals/refreshes results.
- Table tabs **switch between an interactions view and checkpoint-level views** (not just filter one
  list).
- The **C→P→C tree is removed** from this page; checkpoint detail lives in each interaction's
  evaluation view. `buildAgentScorecard` is deleted.

## Page structure (top → bottom)

1. Breadcrumb `Insights · Operational / Agent report` → back restores the Operational lens.
2. **Agent identity header** — avatar, name, team (slim; the big stats move into KPI cards so they
   reflect the filtered period).
3. **Filter card** (report builder).
4. **Generate report** (primary) + **Reset**.
5. **Results** — hidden until first Generate: KPI cards → tabbed results table with Download +
   an active-filter summary line.

## Filter card

- **Date range** (required) — presets: Last 7 / 30 / 90 days, This month, This quarter (+ Custom
  placeholder). Defaults to **Last 30 days**.
- **Campaign** (optional) — All / Collections·HDFC / Sales·Airtel / Support·ICICI / Onboarding.
- **Call duration** (optional) — **Longer than** and **Shorter than**, in minutes (either/both).
- **Intent** (optional) — All / Billing dispute / Payment plan / Plan upgrade / KYC update /
  Collections follow-up / Refund status.

## KPI cards (computed from the filtered set; Δ vs previous equal-length period)

Quality score · **Fatal flags (separate gate, red)** · Interactions evaluated (applicable coverage) ·
Checkpoint pass rate · Avg handle time · Top failing checkpoint (name + fail count).

## Tabbed results table + Download

Tab bar + **Download** (exports current tab; prototype → toast). Tabs:
- **All interactions** — rows = calls: ID, date, channel, campaign, intent, duration, score, fatal
  flag, status. Row → evaluation view.
- **Passed checkpoints** — rows = checkpoints aggregated across filtered calls: checkpoint, detector +
  rule/AI type, category, pass count, pass-rate bar; sorted by strength.
- **Failed checkpoints** — checkpoints with ≥1 fail, sorted by fail count (coaching Pareto); each
  drills to the calls where it failed.
- **Fatal checkpoints** — ZTP/critical checkpoints only, with breach counts + tripping interactions.

## Data & plumbing

- Shared **checkpoint catalog** (~12 checkpoints: name, category, detector, rule/AI type, `ztp` flag).
- `generateAgentInteractions(agent)` — deterministic (name-seeded PRNG) ~40–60 interactions over ~90
  days, each with campaign, channel, duration (sec), intent, score, ztp, and per-checkpoint pass/fail
  derived from the agent's base score.
- `generateAgentReport(agent, filters)` — filter that set by date/campaign/duration/intent, then
  compute KPIs (with prior-period deltas) and the three checkpoint aggregates.
- `openAgentScorecard(name)` rewritten to render the builder; `buildAgentScorecard` removed. New CSS
  for the filter card, KPI row, tab bar, and aggregate rows (reuse existing `.card/.tbl/.chip/.metric`
  where possible).

## Out of scope

- Real export files (Download → toast). Real backend/persistence. Custom date-range picker UI (the
  Custom option is a placeholder toast). Coaching-assignment workflow (the old coaching strip is
  dropped from this page).
