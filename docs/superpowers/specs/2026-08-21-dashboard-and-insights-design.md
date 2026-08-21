# Dashboard & Insights redesign — design spec

**Date:** 2026-08-21
**Status:** Approved design (pre-implementation)
**Source of ideas:** AQM Reporting & Analytics research report (Claralens), summarized in `compass_artifact_wf-77ee2551-…_text_markdown.md`.

## Goal

Rework the Home dashboard and the Insights page so Claralens' reporting matches modern AQM
practice: persona-differentiated report surfaces, a separate fatal/compliance gate, universal
drill-down to timestamped evidence, and no vanity metrics. Home stays the daily QA-Manager
cockpit; **Insights becomes the multi-persona reporting hub.**

Prototype rules still apply (see `[[claralens-working-style]]`): dummy data representing every
scenario, delivered in reviewable phases. All figures are illustrative — no vendor percentage
from the report is hard-coded as an audited claim.

## Decisions locked during brainstorming

- **Framing:** one Home dashboard (daily cockpit); Insights = persona hub.
- **Lens structure:** four persona lenses — Operational, Leadership, Compliance & Risk, Bot QA.
  Detector health folds into Operational.
- **Scope:** all four lenses + Home fully built (phased delivery).
- **Agent Scorecard:** a dedicated `/agents/[id]` page (the report's "foundational artifact"),
  reached by drill-down from the Operational lens; not added to the sidebar.

## Section 1 — Cross-cutting principles (govern every surface)

1. **Fatal/compliance failures are a separate gate, never averaged into quality.** Every surface
   reports a distinct fatal/compliance-failure rate alongside — never inside — the average quality
   score. The scoring engine already voids ZTP calls (`lib/scoring.ts`); this is about *reporting*
   it as its own number everywhere.
2. **Applicable-coverage denominators.** Scores compute on non-N/A checkpoints only (already true);
   surface a visible "computed on X applicable checkpoints" note.
3. **Every aggregate is one click from evidence** → filtered Interactions list → Evaluation Detail →
   timestamped moment. The single most important pattern.
4. **Decision Test / no vanity metrics.** Every primary-screen tile implies an action; always-rising
   counts (e.g. "total evaluations completed") move to drill-downs. 5–9 metrics per primary screen.
5. **Pair the number with the "why."** Quantitative tiles carry a qualitative companion (top failing
   checkpoint, sentiment, an annotation) where the report calls for it.

## Section 2 — Home dashboard redesign (`components/home/PopulatedHome.tsx`)

Same shell, re-pointed through the Decision Test.

**Metric row (6 tiles):** keep *Org quality score*, *Not-evaluable rate*, *ZTP flags (7d)*,
*Rebuttals open*. Replace *Evaluated today* → **Fatal / compliance-failure rate** (the separate
gate). Replace *Queue health* tile → **Coverage** ("100% screened · 12,480 of 14,902 applicable").
Every tile is a `Link` to its filtered list.

**Left column:**
- *Org quality score — 12 weeks* trend, with a **second overlaid line for fatal-failure rate** and
  annotation support ("new script launched").
- *ZTP / fatal flags awaiting review* list (kept) — labeled as the compliance gate, severity-sorted,
  each row → the evaluation.

**Right column:**
- *Queue health* (kept, each row drillable).
- **New: Most-failed checkpoints this week** — compact top-5 Pareto → Operational lens.
- *Saved views* + *Recently opened* (kept, condensed).

## Section 3 — Insights hub shell (`components/insights/InsightsView.tsx`)

Keep the `SubTabs` lens bar + date-range control. Lenses become **Operational · Leadership ·
Compliance & Risk · Bot QA** (all live). A persona hint under the title states each lens's audience
("viewing as: Operational · Analyst & Team Lead"). Detector health becomes a sub-section of
Operational, not its own tab.

## Section 4 — Operational lens + `/agents/[id]`

Lens sections (top→bottom):
1. **Coverage & fatal-gate strip** — coverage %, evaluations scored, **fatal-failure rate
   (separate)**, calibration agreement %. Each drills down.
2. **Most-failed checkpoints (team Pareto)** — ranked bars, each tagged rule-based vs AI/instructional,
   each → interactions that failed it (`?checkpoint=<id>`).
3. **Agent leaderboard** — ranked table (agent · quality · fatal flags · trend spark · coverage),
   showing distribution not just averages. Row → `/agents/<id>`.
4. **Detector health** (folded in) — existing inventory metrics, override drift, most-overridden,
   moments/co-occurrence, as a collapsible sub-section.

**`app/agents/[id]/page.tsx`** (SSG for demo agents) — the foundational artifact:
- Header: identity, overall quality + 12-week trend, **fatal-flag count as a separate figure**,
  applicable-coverage note.
- **Category → Parameter → Checkpoint** breakdown reusing the Scorecard tree pattern read-only,
  aggregated across the agent's calls; each checkpoint's fail-count → that agent's failing
  interactions.
- Per-category scores, compliance category flagged distinctly.
- "Every scored interaction" list → Evaluation Detail. Coaching strip (assigned/completed/improved);
  deeper coaching tracking deferred.

## Section 5 — Compliance & Risk lens (BFSI wedge)

Long surface: scrollable report cards with a left in-page jump nav (Fatal / RBI / Disclosure /
Mis-selling / DPDP / KYC-PCI / Attestation). Each regulation card names its circular/section in a
caption.
1. **Fatal / critical-error (auto-fail) report** — fatal-failure rate reported separately, by
   category · agent · campaign, drilling to evidence. Headline.
2. **RBI recovery / fair-practices (collections)** — mapped to RBI/2022-23/108: call-window
   8:00 a.m.–7:00 p.m. violations, harassment/intimidation, persistent-calling, agent
   identity/purpose disclosure ("mini-Miranda").
3. **Mandatory disclosure adherence** — recording-consent, product disclaimers, interest/APR, IRDAI
   30-day free-look (20.03.2024 notification): present / late / omitted.
4. **Mis-selling surveillance** — RBI/IRDAI patterns (policy-as-FD, unrealistic returns,
   unsuitable/bundled); flagged interactions routed to compliance.
5. **Consent capture & DPDP handling** — consent-notice delivery + valid affirmative-consent per DPDP
   Act 2023; completeness per customer; separate secondary/marketing consent; May 13, 2027 horizon note.
6. **KYC / borrower-verification gate** and **PCI-DSS sensitive-data handling** (PAN/CVV detection,
   redaction coverage) — each an auto-fail report.
7. **100% coverage attestation** + **audit-trail export** — "every interaction screened" report and a
   per-interaction recording+transcript+score+metadata export, filterable, for RBI/IRDAI inspection.

## Section 6 — Leadership lens & Bot QA lens

**Leadership** (outcome-first, trend-first; avoid the one-dial illusion):
1. **Quality-to-business-outcome correlation** (flagship) — quality vs CSAT/FCR/churn/sales-conversion;
   quality = leading indicator, CSAT/NPS = lagging validators (correlated, not on the scorecard).
2. **CSAT / sentiment trend** — early-warning trend, by team/topic, bot-resolved vs human-resolved split.
3. **Team / site / campaign / channel comparison** — quality · fatal-rate · sentiment · volume.
4. **ROI of QA** — manual-QA cost displaced, coverage multiple, improvement tied to retention/revenue.
5. **GenAI executive summary** — static narrative "what changed and why this period" card.

**Bot QA** (own vocabulary + closed-loop story):
1. **Containment & contained-resolution** — containment + contained-resolution + recontact rate.
2. **Escalation / handoff** — planned vs forced, transfer-success, escalation quality.
3. **Intent recognition & fallback** — fallback rate by intent (histogram), confidence distribution,
   drop-off funnel.
4. **Hallucination / error detection** + **"where bots fail"** ranked by intent/flow.
5. **Closed-loop tuning (signature)** — quality-gap → recommendation (prompt/flow/KB/guardrail);
   before/after tuning-impact chart with change annotated on timeline; regression flags;
   human-vs-bot same-scorecard comparison.

## Section 7 — Drill-down, data, and routing plumbing

**Drill-down wiring:**
- Teach `InteractionsTable` to initialize filters from URL query params (`useSearchParams` on mount;
  currently starts from `EMPTY`). Params: `channel, actor, status, assignment, ztp, agent, checkpoint,
  campaign, dateRange, q`.
- Every aggregate → `Link` to `/interactions?…` (or `/agents/<id>`). Add `agent`, `checkpoint`,
  `campaign` as filter dimensions; `checkpoint` is a synthetic filter matched against each
  interaction's failed checkpoints.

**Routing / nav:**
- New route `app/agents/[id]/page.tsx` (client view, SSG demo agents). Reached only by drill-down;
  not in the sidebar.
- Insights stays one route; four lenses are client state on `InsightsView`.

**New dummy data (`lib/data/`):** `agents.ts`, `operational.ts`, `compliance.ts`, `leadership.ts`,
`botqa.ts`; extend `insights.ts` types and `HOME`. Each compliance/agent row references a real
interaction id where possible so drill-downs land. Neutral invented numbers only.

**Components:** `components/insights/lenses/{Operational,Leadership,Compliance,BotQA}.tsx`,
`components/agents/AgentScorecard.tsx` (read-only Scorecard tree), shared blocks (`CorrelationChart`,
`BeforeAfterChart` with annotation, `HistogramBar`). Reuse `Card`, `MiniMetric`, `TrackRow`,
`AreaChart`, `SubTabs`, `Chip`, badges.

## Build sequence (review checkpoints)

1. Principles + **Home redesign** + drill-down param wiring.
2. **Operational lens** + `/agents/[id]`.
3. **Compliance & Risk lens**.
4. **Leadership** + **Bot QA** lenses.

## Out of scope / deferred

- Real backend/auth for any of this (dummy data only).
- Deep coaching-session tracking beyond the agent-page strip.
- Real GenAI generation (exec summary is static canned text).
- Regulatory claims to customers — all dates/figures are illustrative; the report's caveats note
  RBI/IRDAI/DPDP specifics must be confirmed against primary notifications before any customer claim.
