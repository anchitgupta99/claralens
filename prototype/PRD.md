# Claralens — Product Requirements Document

**Product:** Claralens — AI Quality Evaluation for Voice & Text Customer Interactions
**Document owner:** Anchit Gupta
**Status:** Draft v1.0
**Last updated:** 2026-08-21

---

## 1. Overview

Claralens is an AI-powered quality-assurance (QA) platform that automatically evaluates customer interactions — voice calls and text conversations (WhatsApp, SMS, email) — against configurable quality rubrics, then routes a sampled slice to human auditors for review.

The atomic unit of the product is an **Interaction**. The signature surface is the **Evaluation Detail View**, where a single interaction's transcript, media, and evidence-anchored scores are presented together with a full override-and-audit trail.

Claralens replaces manual, low-coverage call auditing (where QA teams listen to 1–2% of calls) with automated evaluation across 100% of interactions, focusing scarce human review where it matters most: failures, disputes, and Zero-Tolerance Policy (ZTP) breaches.

### 1.1 Vision
Every customer interaction is evaluated fairly, transparently, and consistently — with humans in the loop for judgment, not for grunt work.

### 1.2 Design language
Claralens mirrors the Claritel Cloud portal design system: Roboto typography, brand navy `#1b1b3c` / purple `#7c6cd6` / secondary `#b4b4ec`, a lavender page wash `#f0effb`, a left-sidebar app shell, shadcn-style cards, and soft-wash status chips.

---

## 2. Problem Statement

Contact-center QA today is:

- **Low coverage** — manual auditing reaches a tiny fraction of interactions, so most quality issues go unseen.
- **Inconsistent** — different auditors score the same call differently; there is no shared, versioned rubric.
- **Opaque** — agents dispute scores with no evidence trail; managers can't explain why a score is what it is.
- **Slow to improve** — there's no feedback loop between what auditors override and how the automated rubric evolves.
- **Blind to text** — voice-first QA tools ignore the growing share of WhatsApp / SMS / email support.

Claralens addresses each: full-coverage automated scoring, a single versioned rubric, evidence-anchored transparency, detector-health signals that surface where the automated rubric is drifting, and first-class text-channel evaluation.

---

## 3. Goals & Non-Goals

### 3.1 Goals
- Evaluate 100% of ingested interactions automatically against assigned templates.
- Make every score **explainable** — each parameter score anchored to evidence in the transcript/media.
- Enforce **Zero-Tolerance Policies** with automatic critical-fail verdicts.
- Give auditors a fast **override → recompute → audit-trail** loop.
- Surface **detector health**: flag detectors that are too strict, too lenient, stale, or unused so the rubric can be improved.
- Support **voice and text** channels through one shared evaluation model.
- Be **multi-tenant** with a platform-level superadmin shell.

### 3.2 Non-Goals (this version)
- Live/real-time call scoring during a call (evaluation is post-interaction).
- Agent coaching workflows / LMS (out of scope; Claralens surfaces data, coaching lives elsewhere).
- Building the telephony / conversation platform itself (Claralens ingests from existing sources).
- Automated agent disciplinary action (Claralens informs; humans decide).

---

## 4. Personas

| Persona | Role | Primary jobs in Claralens |
|---------|------|---------------------------|
| **QA Manager** | Owns quality outcomes | Monitor scores & trends, review ZTP flags, manage queue health, act on insights |
| **Auditor / Analyst** | Human reviewer | Work the sampling queue, audit interactions, override scores, resolve rebuttals |
| **Quality Admin** | Rubric owner | Build templates, author detectors, set assignment & sampling rules, manage dictionaries |
| **System Admin** | Tenant operations | Manage users/roles, integrations, notifications, retention, branding, audit log |
| **Superadmin (platform)** | Cross-tenant operator | Provision tenants, monitor usage/quotas, manage global library, platform health, support |
| **Agent** (indirect) | Evaluated party | Raises rebuttals via agent portal (enters Claralens as queue items) |

---

## 5. Core Concepts & Data Model

- **Interaction** — one customer conversation (a voice call, or a text thread on WhatsApp/SMS/email). Carries channel, actor (human agent vs. bot), campaign/client, agent, customer, and media/transcript.
- **Template** — a versioned scoring rubric, structured as a three-level tree: **Category → Parameter → Checkpoint**. Weights at each level must total 100%.
- **Checkpoint** — the leaf scoring unit; evaluated to **pass / fail / n-a**. `n/a` checkpoints are excluded from the denominator.
- **Detector** — the mechanism that decides a checkpoint's state. Typed **Rule** or **AI**, versioned, scoped by channel × actor, and carrying a health signal + override rate.
- **Parameter** — groups checkpoints; can be flagged **Critical** and/or **ZTP** (Zero-Tolerance Policy). ZTP parameters pin to the top of their category.
- **Moment** — a detector that fires *outside* the assigned template. Surfaced separately (never mixed into the score); can be **promoted to a template checkpoint** ("detect first, score later").
- **Evaluation** — the scored result of running a template against an interaction, including the computed overall score, verdict, denominator transparency, evidence anchors, moments, overrides, and trail.
- **Override** — a human change to a checkpoint state; triggers an upward recompute and appends a (possibly *material*) entry to the append-only Trail.
- **Verdict / grade** — derived from the overall score, with a hard **Critical fail** when any ZTP checkpoint fails.

### 5.1 Scoring rules
- Overall score is computed bottom-up from the Category → Parameter → Checkpoint tree using per-level weights.
- Denominator excludes `n/a` checkpoints; the header states e.g. *"Scored on 14 of 17 checkpoints · 3 n/a."*
- A failed ZTP checkpoint auto-fails the interaction (**Critical fail**), regardless of other scores.
- Override rate ≥ 15% (threshold **D7**) marks a detector as needing attention.

---

## 6. Functional Requirements

### 6.1 App Shell
- Left sidebar with all 8 sections; header with global search, client/tenant scope selector, notifications, and role indicator.
- A **Superadmin shell** marker at the sidebar foot that switches into the platform shell (visually distinct navy header + platform banner + "Exit to tenant app").

### 6.2 Home (QA Manager dashboard)
- Metric cards (volume, average score, ZTP flags, etc.).
- 12-week score-trend chart.
- ZTP flags list, queue health, saved views, recents.
- Entry point: **Browse interactions**.

### 6.3 Interactions
- Searchable corpus of interactions with working filter pills.
- Columns: Sr. No., Agent, Customer (+phone), channel, actor, template, checkpoint-ratio, status, score.
- Filters include channel, actor, template, status, and **Has override**.
- Row click → Evaluation Detail View.

### 6.4 ⭐ Evaluation Detail View (the core surface)
**Voice interactions:**
- Audio player with moving playhead + waveform; speaker-separated timeline (Agent / Customer / Moments lanes).
- Synced transcript with English-translation toggle (for non-English calls, e.g. Hindi).
- Evidence anchoring: **Show evidence** on a score → transcript scrolls to and highlights the exact line(s).

**Text interactions (WhatsApp / SMS / email):**
- Message-thread view replaces the audio timeline — business messages right, customer left.
- Per-message checkpoint tags and moment tags; Both / Scored / Moments and English toggles behave the same.
- Email threads add subject, attachments, and a stacked-card layout (a thread = one interaction).

**Shared scorecard & actions (both channel types):**
- Collapsible **Category → Parameter → Checkpoint** scorecard; expand a parameter to see checkpoints.
- Checkpoint states pass / fail / **n/a** (with inline n/a reason).
- Sticky **denominator transparency** header.
- Detectors shown versioned + typed, with override-rate chips (when ≥ 15%).
- **Moments** as a third transcript lane + a separate block below the scorecard.
- **ZTP** parameters pinned top; failed ZTP → auto Critical fail.
- **Leaf-level override**: change a checkpoint state → inline **delta preview** (e.g. `param 50 → 100 · total 84 → 93 · ZTP change`) → confirm → recompute upward → append to the append-only **Trail** (flagged *material* if it flips the ZTP verdict).
- Top-level actions: Agree / Assign / Re-evaluate.
- **Audit mode**: when opened from a queue, shows an audit-mode banner and routes breadcrumb/back to the originating section.

### 6.5 Insights
- **Overview lens** — volume-vs-quality, bot-vs-human, ZTP trend, quality-by-channel.
- **Detector-health lens** — inventory (live / unreliable / stale / unused), 8-week override-rate drift chart, most-overridden detectors, and Moments frequency + co-occurrence.
- Lens switching within the section.

### 6.6 Not-Evaluable
- Surfaces interactions that couldn't be scored (missing audio, unmappable, unsupported), with reasons.

### 6.7 Review
- **Sampling queue** — auto-populated from sampling rules (% of passes/fails + 100% of ZTP). Columns: source rule, assignee, age, **SLA chip** (on-track / due-soon / breached). Row/Audit → Evaluation Detail View in audit mode.
- **Rebuttal queue** — agent disputes (from agent-portal API or team-lead entry): disputed-parameter chips, reason, original score, entry path. Actions: **Ignore** (reason captured) or **Re-audit** (opens detail in audit mode).

### 6.8 Quality Setup
- **Detector Library** — searchable list (filters: AI/Rule, Checkpoints/Moments, Unreliable/Stale/Unused), health signals, bulk enable/disable. **Detector editor** drawer with three-condition authoring (Pass / Fail / Not-applicable definitions + sample-phrase chips), type + channel/actor scope, version history (delete blocked while assigned). **Playground** (run vs. sample set → fire rate, hits/misses; required for AI detectors before assignment — **D10**). **Import wizard** (Source → Parse → Review → Publish → land as unassigned Moments). **Promote to template** on any Moment.
- **Templates** — Template Library (cards with scope + counts + "used by N campaigns/bots"; clone-from-prebuilt; archive blocked while assigned). **Template Editor** — the three-level tree with **live weight validation** (each level totals 100%, green/red chips recompute on keystroke), per-parameter Critical + ZTP toggles (ZTP pinned top — **D8**), checkpoints added only from the Detector Library picker (scope-filtered), per-checkpoint n/a rule, blast-radius banner, and a Save dialog with the versioning choice (apply-to-future vs re-evaluate-historical with cost/time estimate).
- **Assignment** — default template per channel/actor (nothing goes unscored) + a flat Campaign/Bot × Channel × Actor → Template table (no inheritance; unassigned rows show "uses default").
- **Sampling rules** — % of passes / fails / ZTP routed to human audit, per scope, with auditor pool and a live **est. audits/day** preview.
- **Dictionaries** — per-language profanity lists (English / Hindi / Marathi / Tamil) across severity L1–L4, with global / override / custom sources and add/remove (severe terms masked).

### 6.9 Data & Ingestion
- **Sources** — API connectors, storage buckets, manual uploads; each with a health status (connected / degraded / error) and sync/reconnect.
- **Upload** — dropzone + mapping form (client / campaign / agent / channel / actor) + validation preview (valid / needs-mapping / unsupported) before queueing.
- **Evaluation runs** — runs as first-class objects: progress bars, evaluated / not-evaluable / failed counts, run-detail with re-run, and a New-run flow (filter → template → auto/manual).
- **Processing monitor** — queue depth, p50/p95 latency, failure rate, throughput chart, and a failures table with per-row retry (retryable vs. not).

### 6.10 Admin
- **Users & roles** — user table (role + status chips) + Invite-user flow (SSO-enforced).
- **Integrations** — Slack, Webhooks, SSO/SAML, Agent-portal API, S3 export, Zendesk (connect + enable toggles).
- **Notifications** — alert-routing table (event → channels → recipients) with per-rule toggles.
- **Retention** — recordings / transcripts / evaluations policy, PII redaction, right-to-erasure.
- **Audit log** — append-only, tamper-evident (hash-chained) trail of admin and system actions.
- **Branding** — product name, accent-color swatches with live preview, logo upload.

### 6.11 Superadmin Shell (platform)
- Entered from the sidebar-foot marker; visually distinct; every action access-logged.
- **Tenants** — provisioned tenants (plan, volume, status) + Provision-tenant flow.
- **Usage & quota** — per-tenant monthly usage bars (red near cap).
- **Global library** — global templates / detectors / dictionaries seeded into every tenant.
- **Platform health** — per-service status/uptime, throughput chart, incidents.
- **Support tools** — access-logged cross-tenant support sessions.

---

## 7. Key Product Decisions (referenced as D#)

| ID | Decision |
|----|----------|
| **D5** | An email thread = one interaction. |
| **D7** | Detectors with override rate ≥ 15% are flagged as unreliable/needs-attention. |
| **D8** | ZTP parameters pin to the top of their category (in both scorecard and template editor). |
| **D10** | AI detectors must pass a Playground run before they can be assigned. |
| — | Checkpoints are authored only in the Detector Library, never inline in a template. |
| — | Moments never contribute to a score until promoted to a checkpoint ("detect first, score later"). |
| — | Assignment has no inheritance; every scope resolves to a default template so nothing is unscored. |

---

## 8. Non-Functional Requirements

- **Transparency** — every score must be explainable and evidence-anchored; the trail is append-only.
- **Auditability** — admin/system actions are hash-chained and tamper-evident.
- **Multi-tenancy** — tenant isolation with a separate platform shell; cross-tenant access is always logged.
- **Internationalization** — multi-language transcripts and dictionaries (English, Hindi, Marathi, Tamil to start); English-translation toggle on non-English content.
- **Privacy** — PII redaction, configurable retention, right-to-erasure; profane dictionary terms masked in the UI.
- **Channel-agnostic core** — the scorecard, override, moments, and trail are shared across voice and text (composition over duplicate screens).

---

## 9. Success Metrics

- **Coverage** — % of ingested interactions automatically evaluated (target: ~100% of evaluable).
- **Human focus** — % of auditor time spent on failures / ZTP / disputes vs. random sampling.
- **Detector health** — trend of detector override rate (fewer detectors above the D7 threshold over time).
- **Dispute resolution** — rebuttal queue age / SLA adherence.
- **Explainability** — % of scores with evidence anchors (target: 100%).
- **Time-to-audit** — median age of items in the sampling queue vs. SLA.

---

## 10. Current State

A complete, clickable **design prototype** exists (vanilla HTML/CSS/JS, dummy data) covering **every section above with no stubs remaining** — app shell, Home, Interactions, Evaluation Detail (voice + text, v0.2 three-level scoring), Insights (both lenses), Not-Evaluable, Review (Sampling + Rebuttal queues), Quality Setup (all five tabs), Data & Ingestion (four tabs), Admin (six tabs), and the Superadmin shell (five tabs).

The prototype validates UX and interaction design ahead of engineering.

---

## 11. Roadmap (indicative)

| Phase | Scope |
|-------|-------|
| **0 — Prototype** | ✅ Complete. Full clickable design prototype on dummy data. |
| **1 — Foundation** | Real app framework, design system, data models, ingestion of one source type, one channel end-to-end. |
| **2 — Evaluation engine** | Template execution, detector runtime (Rule + AI), scoring engine, ZTP verdicts, evidence anchoring. |
| **3 — Human loop** | Sampling rules → queue, override/recompute/trail, rebuttals, audit mode. |
| **4 — Insights & detector health** | Detector-health lens, analytics lenses. |
| **5 — Text channels** | WhatsApp / SMS / email evaluation on the shared model. |
| **6 — Platform** | Multi-tenancy, superadmin shell, global library, usage/quota, admin controls. |

---

## 12. Open Questions

- What is the source of truth for transcripts — ingested from telephony/ASR, or generated in-platform?
- What are the SLAs for the sampling and rebuttal queues, and are they per-tenant configurable?
- What AI model(s) back the AI detectors, and how are their versions/rollbacks governed?
- What is the historical re-evaluation cost model (compute/time) shown in the template Save dialog based on?
- Which integrations are launch-blocking vs. fast-follow?

---

## 13. Out of Scope (explicitly)

- Real-time / in-call scoring and agent assist.
- Agent coaching, learning management, or disciplinary workflows.
- Building telephony, IVR, or messaging infrastructure.
- Customer-facing surfaces (Claralens is an internal QA tool).
