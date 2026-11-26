# Claralens — Design Prototype

A clickable, self-contained design prototype for **Claralens** (AI quality-evaluation for voice + text customer interactions). No backend, no build step, no framework — just open it.

## How to open
Double-click **`index.html`** in any modern browser. Everything runs client-side on dummy data.

> If your browser blocks the local `data.js`/`app.js` from a `file://` page, run a tiny static server from this folder instead:
> `python -m http.server 8000` → open `http://localhost:8000`

## What's in Phase 1 (this build)
- **App shell** — left sidebar (all 8 sections), header with global search, client scope, notifications, role.
- **Home** (QA Manager) — metric cards, 12-week score trend, ZTP flags, queue health, saved views, recents.
- **Interactions** — searchable corpus with working filter pills, channel/actor/template badges, status states. ~15 rows across collections / support / sales and voice / WhatsApp / SMS.
- **⭐ Evaluation Detail View** (the heart) — audio player with a moving playhead + waveform, synced transcript, English-translation toggle, evidence-anchored parameter scores (click **Show evidence** → transcript jumps + highlights), ZTP callout, **Override** (recomputes the overall score and writes to the append-only Trail Timeline), Agree / Assign / Re-evaluate.
- **Insights → Overview** — volume-vs-quality, bot-vs-human, ZTP trend, quality-by-channel. Other lenses stubbed.
- **Not-evaluable**, **Review**, **Quality Setup**, **Data & Ingestion**, **Admin** — "coming in a later phase" stubs so the whole product is legible.

## v0.2 scoring model (Evaluation Detail View)
The detail view now implements the three-level model from `claralens-nav-map-v02`:
- **Category → Parameter → Checkpoint** scorecard (collapsible; expand a parameter to see its checkpoints).
- **Checkpoint states**: pass / fail / **n/a** (n/a is excluded from the denominator, with the reason shown inline).
- **Denominator transparency** in the sticky header: *"Scored on 14 of 17 checkpoints · 3 n/a."*
- **Detectors** are versioned + typed (`Rule` / `AI`) and carry an **override rate** (shown when ≥15%, the D7 threshold).
- **Moments** — detectors firing outside the template — appear as a third transcript lane (toggle: Both / Scored / Moments) and in a separate block below the scorecard, never mixed into the score.
- **ZTP** parameters pin to the top of their category; a failed ZTP checkpoint auto-fails the interaction ("Critical fail").
- **Leaf-level override**: change a checkpoint's `pass/fail/n/a`, see an inline **delta preview** (`param 50 → 100 · total 84 → 93 · ZTP change`), confirm → recompute upward → append to the leaf-level **Trail** (marked *material* if it flips the ZTP verdict).

## Try this
1. Home → **Browse interactions** → open **IX-90412** (the flagged collections call).
2. In the scorecard, expand **No threats or harassment** (pinned top of Compliance, ZTP).
3. On the failing *"No threat of legal action"* checkpoint, set the override to **Pass** → preview shows `total 84 → 93 · ZTP change` → **Confirm**. The header verdict flips **Critical fail → Excellent** and the Trail gains a *material* entry.
4. Use the transcript **evidence anchors** and the **Both / Scored / Moments** timeline toggle; toggle **English** on the Hindi call.

## Detector Library (Quality Setup)
Quality Setup is now live, with the **Detector Library** as its active tab (§5):
- **List** of the detector library (a page of a fictional 143) — search, filter pills (AI / Rule, Checkpoints / Moments, Unreliable / Stale / Unused), **health signals** (unused · stale · unreliable · overlapping), bulk select + enable/disable, columns per §5.1 (used-in, fires 30d, override rate, last fired, state).
- **Detector editor** (side drawer): three-condition authoring — **Pass / Fail / Not applicable**, each with a definition + sample-phrase chips — plus type (AI / Rule), channel × actor scope, and version history. Delete is blocked while assigned; disable instead.
- **Playground**: run a detector against a sample set → fire rate, sample hits & misses. Required for AI detectors before assignment (D10).
- **Promote to template**: on any Moment — the "detect first, score later" path that turns an observed detector into a scored checkpoint.
- **Import wizard**: Source → Parse → Review → Publish — brings the 143 legacy detectors in as unassigned Moments.

## Template Library + Editor (Quality Setup)
The **Templates** tab is now live (§4.5, §6.1):
- **Template Library** — cards showing scope, category/parameter/checkpoint counts, and "used by N campaigns/bots". **Clone to customize** from prebuilt starters (never an empty grid); archive is blocked while a template is assigned.
- **Template Editor** — the three-level **Category → Parameter → Checkpoint** tree:
  - **Live weight validation** at every level — checkpoints total 100% within a parameter, parameters within a category, categories to 100% — green/red chips recompute as you type.
  - **Critical** and **ZTP** toggles per parameter; ZTP parameters pin to the top of their category (D8).
  - Checkpoints are **added from the Detector Library** (scope-filtered picker) — never authored inline.
  - Per-checkpoint **n/a rule**, a **blast-radius** banner, and a **Save dialog** with the versioning choice (apply-to-future vs re-evaluate-historical with a cost/time estimate).

The rest of Quality Setup is also live (§4.5):
- **Assignment** — a **default template per channel/actor** (so nothing goes unscored) plus a flat **Campaign/Bot × Channel × Actor → Template** table (no inheritance). Unassigned rows show "uses default".
- **Sampling rules** — % of passes / fails / ZTP routed to human audit, per scope, with an auditor pool and a live **est. audits/day** preview that recomputes as you change the percentages.
- **Dictionaries** — per-language profanity lists (English / Hindi / Marathi / Tamil) across severity **L1–L4**, with global / **override** / **custom** term sources and add/remove (severe terms masked).

## Calibration + Detector health (Review, Insights)
The final v0.2 surfaces (§6.3, §6.4):
- **Review → Calibration** — **detector-level**, not just auditor-level. A table of the biggest override drivers with a **direction bar** (false-positive = flagged fail then overridden to pass → *too strict*; false-negative = passed then overridden to fail → *too lenient*), top campaign, and a trend sparkline. Plus **auditor calibration** — agreement with machine, deviation vs peers, and lean (strict / lenient / balanced).
- **Insights → Detector health** lens — inventory (live / unreliable / stale / unused), the 8-week **override-rate drift** chart, most-overridden detectors, and **Moments** frequency + co-occurrence.

## Review queues (Sampling + Rebuttals)
The Review section is now complete (§4.3):
- **Sampling queue** — auto-populated from sampling rules (% of passes/fails + 100% of ZTP), with source rule, assignee, age, and an **SLA chip** (on track / due soon / breached). Opening a row enters the Evaluation Detail View in **audit mode**.
- **Rebuttal queue** — agent disputes (from the agent-portal API or team-lead entry) showing disputed parameters, reason, and original score, with **Ignore** (reason captured) or **Re-audit** (opens the detail in audit mode).

## Text-channel detail views (SMS / WhatsApp / email)
Opening a WhatsApp, SMS, or email interaction now renders a **message thread** in place of the audio timeline — the same header, scorecard, moments, override, and trail are reused (composition over new screens):
- **Message bubbles** — business messages right, customer left; per-message **checkpoint tags** and **moment tags**; the Both / Scored / Moments and English toggles work the same.
- **Evidence anchors** jump to and highlight the exact message; checkpoint override works in audit mode.
- **Email** threads get a subject line, attachments, and a stacked-card layout (a thread = one interaction, decision D5).

## Data & Ingestion
The Data & Ingestion section is live (§4.6) with four tabs:
- **Sources** — API connectors, storage buckets, and manual uploads, each with a **health status** (connected / degraded / error) and sync/reconnect actions.
- **Upload** — a dropzone, a **mapping** form (client / campaign / agent / channel / actor), and a **validation preview** (valid / needs-mapping / unsupported) before queueing.
- **Evaluation runs** — runs as a first-class object: progress bars, evaluated / not-evaluable / failed counts, a run-detail view with **re-run**, and a **New run** flow (filter → template → auto/manual).
- **Processing monitor** — queue depth, p50/p95 latency, failure rate, a throughput chart, and a **failures table with per-row retry**.

## Admin
The Admin section is live (§4.7) with six tabs:
- **Users & roles** — user table with role and status chips, plus an **Invite user** flow (SSO-enforced).
- **Integrations** — Slack, Webhooks, SSO/SAML, Agent-portal API, S3 export, Zendesk — with connect and enable toggles.
- **Notifications** — an **alert-routing** table (event → channels → recipients) with per-rule toggles.
- **Retention** — recordings / transcripts / evaluations policy, PII redaction, and right-to-erasure.
- **Audit log** — **append-only, tamper-evident** (hash-chained) trail of admin and system actions.
- **Branding** — product name, accent-color swatches with a **live preview**, and logo upload.

## Superadmin shell
A **separate platform shell** (§4.8), entered from the "Superadmin shell" marker at the bottom of the sidebar. It's visually distinct (navy header + platform banner, "Exit to tenant app"), and every action is access-logged. Five tabs:
- **Tenants** — provisioned tenants with plan, volume, and status, plus a **Provision tenant** flow.
- **Usage & quota** — per-tenant monthly usage bars that turn red near the cap.
- **Global library** — the global templates / detectors / dictionaries seeded into every tenant.
- **Platform health** — per-service status and uptime, throughput chart, and incidents.
- **Support tools** — **access-logged** cross-tenant support sessions.

**Every section of Claralens is now built and live — no stubs remain.**

## Files
| File | Purpose |
|------|---------|
| `index.html` | App shell |
| `styles.css` | Claritel design system (tokens, components) |
| `data.js` | Dummy data (interactions, evaluations, insights) |
| `detectors.js` | Detector Library data + health signals |
| `templates.js` | Templates (three-level trees) + prebuilt starters |
| `calibration.js` | Calibration + detector-health data |
| `review.js` | Sampling + Rebuttal queue data |
| `text-evals.js` | WhatsApp / SMS / email thread evaluations |
| `quality-config.js` | Assignment, sampling rules, dictionaries |
| `ingestion.js` | Sources, runs, processing, upload preview |
| `admin.js` | Users, integrations, alerts, retention, audit, branding |
| `superadmin.js` | Tenants, usage, global library, platform health, support |
| `app.js` | Router, views, and all interactivity |

Design language follows the **Claritel Cloud portal** (Roboto, brand navy `#1b1b3c` / purple `#7c6cd6`, lavender washes).
Built as a design prototype for review — next phases add Review, Quality Setup, Data & Ingestion, and text-channel detail views.
