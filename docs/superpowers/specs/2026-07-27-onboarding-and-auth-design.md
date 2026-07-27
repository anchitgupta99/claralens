# Onboarding & Auth — Design Spec

**Date:** 2026-07-27
**Status:** Approved for planning
**Track:** Claralens Next.js app (`claralens-next`)

## Summary

Claralens currently opens straight onto a populated Home dashboard — there is no
front door and no first-run experience. This spec designs the full **onboarding
journey** as one cohesive flow, implemented in phases:

1. **Auth** — invite-only front door (Sign in · Accept invite · Forgot/reset).
2. **First-admin setup** — an empty Home with a guided, resumable checklist that
   deep-links into the real product screens.
3. **Invited-teammate join** — accept invite → land on a populated Home with a
   light, role-aware welcome.
4. **Superadmin separation** — superadmin gets its own front door, the in-app
   backdoor is removed, and the "provision tenant" flow closes the loop by
   generating the invite a new admin accepts.

The account model is **invite / provision only** — there is no public self-serve
signup. This is a design prototype on dummy data; there is no real backend or
authentication. "Signing in" routes; onboarding state is client-side.

## Journey overview

```
   /platform (superadmin) ──▶ Provision tenant ──▶ "Invite sent" (link)
                                                         │
                                                         ▼
   /signin (tenant) ──────────────────────────▶ /invite/[token] (accept)
        │  demo personas                              │  who are you?
        │                                    ┌────────┴─────────┐
        ▼                                    ▼                  ▼
   Returning admin ──▶ populated Home   First admin        Invited teammate
                                         empty Home +       populated Home +
                                         5-step checklist   light role welcome
```

The setup checklist maps 1:1 onto the existing data model
(Connection → Batch → Template → Assignment → first Evaluation), so onboarding is
a guided first pass through the real product rather than a throwaway flow.

## Architecture & entry points

### Two separate front doors

| Door | Route | Who | Leads to |
|---|---|---|---|
| Tenant | `/signin` | QA managers, auditors, admins | Tenant app (Home) |
| Platform | `/platform` | Superadmin / Claritel staff | Superadmin shell |

- The **sidebar-foot backdoor into superadmin is removed.** Superadmin is only
  reachable via `/platform`. The platform door carries the navy platform-shell
  treatment so it's unmistakably a different surface.
- **Tenant `/signin`** carries three visible **demo personas** (returning admin /
  new admin first-run / accept an invite), labeled as demo shortcuts so they read
  as a prototype affordance, not real login controls.

### Routes

All auth/onboarding entry routes are **standalone** (no app shell), using the same
conditional-`AppFrame` isolation approach already used for `/docs`.

- `/signin` — tenant sign-in + demo personas
- `/platform` — superadmin sign-in
- `/invite/[token]` — accept invite
- `/forgot` — request password reset
- `/reset` — set new password

`AppFrame` (`components/shell/AppFrame.tsx`) currently shows Sidebar+Header for all
routes except `/docs*`. It gains the auth routes to the standalone set.

### Onboarding state

Client-side only (no backend):

- A React context provider (`OnboardingProvider`) holds mode + progress, persisted
  to `localStorage` so it survives reloads within the prototype.
- Bootstrapped by a `?firstrun=1` query flag (set by the invite-accept flow and
  the "New admin" demo button); defaults off.
- Drives: empty-vs-populated data (`workspaceHasData`), whether the checklist
  shows, and per-step completion.

## Auth screens

**Shared layout:** split-screen — left brand panel, right form column. Shared
structure lets the two doors look related but distinct. Built from existing
primitives (`Card`, `TextInput`, `Button`, `Toast`).

### `/signin` (tenant)
- Left panel: lavender wash (`#f0effb`) → soft purple gradient, Claralens logo, a
  one-line value prop ("Quality intelligence for every conversation"), and a
  subtle decorative motif (faint waveform / checkpoint nod to call-QA).
- Right: centered card — email + password, "Sign in" (purple primary),
  "Forgot password?" link, and a footer link "Platform operator? Sign in here →"
  (`/platform`).
- **Demo persona row** below the card, labeled "Demo shortcuts": three outline
  buttons — *Returning admin* · *New admin (first run)* · *Accept an invite*.
  - Returning admin → populated Home (today's experience).
  - New admin → `/signin` sets `firstrun` → empty Home + checklist.
  - Accept an invite → `/invite/[token]` with a canned first-admin token.

### `/platform` (superadmin)
- Same split layout, but the left panel takes the **navy platform treatment**
  (`#1b1b3c`), "Claralens Platform" wordmark, "Operator console" label.
- Right: same card, "Sign in to platform" button, "← Back to tenant sign-in" link.

### `/invite/[token]` (accept invite)
- Single centered card (no persona row). Resolves the token to an invite and shows
  context: "You've been invited to **{workspace}** as a **{role}**", who invited
  them, fields to set **name + password**, "Join workspace" button.
- On submit, routes by role:
  - First admin → `firstrun` → empty Home + checklist.
  - Teammate → populated Home + light role-aware welcome.

### `/forgot` → `/reset`
- `/forgot`: minimal centered card, email field, "Send reset link", plus a success
  confirmation state.
- `/reset`: new-password + confirm fields, strength hint, "Set password" →
  `/signin`.

## First-admin empty Home + welcome checklist

When a first-run admin lands, Home becomes the onboarding surface (no metrics/charts
— there is no data yet).

**Layout:**
- **Welcome hero:** "Welcome to Claralens, {name} 👋 — let's get your first
  conversations evaluated." + a **progress bar (0 of 5)**.
- **5-step checklist**, each card: step number, title, one-line why, a primary CTA
  deep-linking into the real screen, and a completion check. Current step
  highlighted; upcoming steps muted; completed steps collapse to a checked row.

| # | Step | CTA → route |
|---|---|---|
| 1 | Connect a data source | Admin › Connections |
| 2 | Create your first batch | `/batches` (Fetch/Upload) |
| 3 | Set up a scoring template | Quality Setup › Templates (clone a prebuilt) |
| 4 | Create an assignment | `/assignment` |
| 5 | See your first results | `/interactions` |

**Behaviors:**
- **Resumable & skippable** — each step tracks done/skipped; leaving and returning
  restores where you left off.
- **"Use sample data" escape hatch on step 1** — connecting a real source needs
  credentials a new admin may lack on day one, so this loads dummy batches so the
  rest of the flow completes immediately. It is also how the prototype populates a
  workspace on demand.
- **"Explore on my own"** dismisses the full-screen onboarding → normal (still
  sparse) Home with a compact **"Getting started (n/5)"** card pinned at the top.
- **Empty states elsewhere on Home** — metric tiles and charts read "No evaluations
  yet — finish setup to see quality trends" rather than showing zeros.

**Graduation:** once an assignment has run (step 5 reachable), Home flips to the
existing **populated dashboard**, and the checklist shrinks to the collapsible top
card until all 5 are done — then it disappears.

## Invited teammate

- Same `/invite/[token]` accept card → set name + password → but **no setup
  checklist** (setup is already done). Lands on the **populated Home** with a
  **light, dismissible welcome banner**: "Welcome to {workspace}, {name} — you're
  set up as a **{role}**."
- **Role-aware landing + quick links:** an *auditor* is nudged to their sampling
  queue (Review); a *QA manager* to Insights. 2–3 relevant links in the banner,
  then it dismisses.

## Superadmin provisioning loop

- The existing "Provision tenant" modal collects **company name, plan, and the
  first admin's name + email**.
- On submit, it lands on an **"Invite sent" confirmation**: shows the admin email,
  a **copyable invite link**, and an **"Open invite →"** button that navigates to
  `/invite/[token]` — you become that new admin and continue into the empty-Home
  checklist.
- The provisioned tenant appears in the Tenants table as **"Pending setup"** until
  the admin completes onboarding, visibly closing the loop in the platform view.

Full circle: **provision → invite → accept → guided setup → active tenant.**

## Data & state model

**New data file `lib/data/onboarding.ts`:**
- `ONBOARDING_STEPS` — the 5 steps: `{ id, title, description, ctaLabel, route,
  icon, estMinutes }`.
- `INVITES` — canned invite tokens so `/invite/[token]` resolves: one → first-admin
  invite (→ checklist), one → teammate invite (→ populated Home). Shape:
  `{ token, workspace, inviterName, role, email }`.
- `DEMO_PERSONAS` — the sign-in shortcuts and the state each bootstraps.

**Onboarding state — `components/onboarding/OnboardingProvider.tsx` (client context):**
- Holds: `mode` (`firstrun` | `normal`), `completed` set, `skipped` set,
  `dismissed`, `sampleDataLoaded`, `role`.
- Actions: `completeStep`, `skipStep`, `loadSampleData`, `dismiss`, `reset`.
- Persisted to `localStorage`; survives reloads. A `reset` control is exposed in
  the Profile page (under a small "Demo" affordance) for re-demoing.
- Bootstrapped by `?firstrun=1`.

**"Has data" gating:** Home and the dashboards derive `workspaceHasData` from
onboarding state (`sampleDataLoaded || completed.has('assignment')`). When false →
empty states; when true → the existing dummy data renders as today. This gates
existing data rather than duplicating it — a surgical change.

**Types → `lib/types.ts`:** `OnboardingStep`, `OnboardingState`, `Invite`,
`DemoPersona`. Superadmin `Tenant` gains a `"Pending setup"` status.

## Non-goals / YAGNI

- No real authentication, sessions, tokens, password hashing, or email delivery.
- No public self-serve signup (invite/provision only).
- No SSO/2FA screens in this pass (2FA already exists as a profile toggle; not part
  of onboarding here).
- No org/role management beyond what's needed to render invite context.

## Implementation phasing

For the plan to slice:

1. **Auth + routing** — `/signin`, `/platform`, `/forgot`, `/reset`, `/invite/[token]`
   shells; `AppFrame` isolation for auth routes; demo persona wiring.
2. **Onboarding provider + empty Home + checklist** — `OnboardingProvider`,
   `lib/data/onboarding.ts`, `workspaceHasData` gating, checklist UI, sample-data
   escape hatch, empty states, graduation to compact card.
3. **Invite-accept + teammate + provisioning loop + superadmin separation** —
   invite-accept screen, teammate welcome banner, provision-tenant "invite sent"
   loop, remove sidebar-foot backdoor, "Pending setup" tenant status.
4. **Polish** — empty-state pass, responsive, copy, reset control.
