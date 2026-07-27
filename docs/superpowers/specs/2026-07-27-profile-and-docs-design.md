# Profile page + Documentation site — Design

**Date:** 2026-07-27
**Status:** Approved, ready for planning

## Summary

Two additions to the app, both reached from the header profile menu:

1. **Profile** — the profile menu's `Profile` item becomes a real route (`/profile`): a personal account page for the current user, inside the app shell.
2. **Documentation** — a new menu item that opens a standalone in-app doc site (`/docs`) in a **new tab**. For this phase we ship the full index/navigation plus a fully written **Introduction** article; all other articles are stubs to be written later.

`Billing` stays a placeholder (out of scope). Logout unchanged.

## Motivation

The profile menu (`components/shell/ProfileMenu.tsx`) currently lists Profile · Billing · Logout, all as dead buttons that only close the menu. Profile should lead somewhere real, and the product needs a documentation entry point. Documentation will eventually be an external doc site; for now it lives in this repo at `/docs` so it can be built and kept visually consistent.

---

## Section 1 — Profile menu changes

File: `components/shell/ProfileMenu.tsx`.

New item order, grouped with dividers so "help" is visually separate from account and session:

```
[ identity header — avatar, name, email, role ]   (unchanged)
────────────────────────────────
Profile        → /profile
Billing        → placeholder (unchanged)
────────────────────────────────
Documentation ↗ → opens /docs in a NEW TAB
────────────────────────────────
Logout          (danger)
```

- `Documentation` shows a trailing "open in new / north-east arrow" icon and opens `/docs` via `target="_blank"` (new tab).
- `Profile` navigates to `/profile` (client navigation, closes the menu).
- `Billing` behavior is unchanged (still a no-op placeholder).
- Menu items that navigate become links/router pushes rather than plain buttons; the existing hover/danger styling is preserved.

---

## Section 2 — Profile page (`/profile`)

Route `app/profile/page.tsx`, rendered **inside the app shell** (sidebar + header remain). Single scrollable page composed of cards, reusing existing primitives: `PageHead`, `Card`, `Field` / `TextInput` / `Select`, `Switch`, `Modal`, `Toast`.

### Content

1. **Identity card** — large avatar (initials), name, email, role badge. Read-only.
2. **Personal information** (editable card, with a `Save` button)
   - Display name — text (editable)
   - Job title — text (editable)
   - Email — read-only (managed by admin)
   - Timezone — select (editable)
3. **Notifications** (card of `Switch` toggles, local state)
   - Evaluation assigned to me
   - Weekly quality digest
   - Rebuttal responses
   - Calibration reminders
4. **Security** (card)
   - Password — shows masked value + `Change password` button → opens a `Modal` (current / new / confirm fields)
   - Two-factor authentication — select or toggle (Off by default)

### Behavior

- **Save** on Personal information → success `Toast`; state is local/dummy (no backend).
- **Notification** toggles flip live in local state.
- **Change password** modal → on save, closes and fires a success toast. Prototype only; no real auth.
- All data is dummy: the existing `CurrentUser` plus a small dummy profile record (job title, timezone, notification prefs) added to `lib/data/`.

### Data

- Add a dummy profile record (e.g. in `lib/data/profile.ts` or extend the current-user data) holding the editable fields and notification-preference defaults. Types added to `lib/types.ts` as needed.

---

## Section 3 — Documentation site (`/docs`)

Opens in a new tab as a **standalone doc site with its own layout** — its own header and sidebar, **not** the Claralens app shell.

### Routes & layout

- `app/docs/layout.tsx` — standalone docs chrome:
  - **Docs header**: "Claralens Docs" wordmark, a search box, and a "← Back to app" link.
  - **Left sidebar**: the full index (categories → article links), with the active article highlighted.
  - **Main**: the article content.
- `app/docs/page.tsx` — renders the **Introduction** article (written out).
- `app/docs/[...slug]/page.tsx` — renders any article by slug. Written articles render their content; **stub** articles render the title plus a tidy "This article is coming soon" state, inside the same docs layout so navigation always works.

### Full index (all titles present; only Introduction is written this phase)

- **Getting started** — Introduction (written) · Quick start · Core concepts
- **Interactions & evaluations** — Browsing interactions · Reading an evaluation · Overriding a score · Evidence & moments
- **Quality setup** — Detectors · Templates & scoring trees · ZTP parameters · Dictionaries
- **Data** — Connections · Batches (fetch & upload) · Assignments
- **Insights & review** — Insights dashboard · Detector health · Calibration · Sampling & rebuttals
- **Administration** — Users & roles · Integrations · Retention & audit · Branding
- **Reference** — Glossary · Scoring model · FAQ

### Content model

- A single docs index structure in `lib/data/docs.ts`: ordered categories, each with articles `{ slug, title, status: "published" | "stub" }`, and body content for published articles.
- Only `introduction` is `published` with full body; every other article is `stub`.

### Introduction article (written this phase)

Covers: what Claralens is and who it's for; a tour of the core concepts (interactions & evaluations, the scoring model, ZTP, templates, batches & assignments); how the documentation is organized; and where to go next.

### Behavior

- **Search box** filters the sidebar index live (client-side, by title match). No full-text search.
- Sidebar link for a stub article still navigates and shows the "coming soon" state.
- Because docs open in a new tab and use their own layout, there is no dependency on the app sidebar/header.

---

## Out of scope

- Billing page (stays a placeholder).
- Real authentication / backend persistence for profile edits or password change.
- Writing the non-Introduction articles (this phase ships them as stubs).
- Full-text docs search; external subdomain hosting (docs live at `/docs` in this repo).

## Testing / verification

- Build clean (`npm run build`).
- Profile: `/profile` renders, edits + Save toast work, notification toggles flip, change-password modal opens and confirms.
- Docs: `/docs` renders Introduction; sidebar lists the full index; a stub slug renders the coming-soon state; search filters the index; menu item opens `/docs` in a new tab.
- Verify via DOM + server preview logs (screenshots remain unavailable in this environment).
