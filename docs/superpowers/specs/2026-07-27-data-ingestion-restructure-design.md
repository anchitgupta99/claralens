# Data & Ingestion Restructure — Design Spec

**Date:** 2026-07-27
**Status:** Approved for planning
**Area:** Claralens Next.js app (`claralens-next`)

---

## 1. Problem

The **Data & Ingestion** tab bundles four unrelated jobs, for four different
people, at four different frequencies, under an engineer's word ("ingestion")
that no customer uses:

| Sub-tab today | Real job (customer words) | Who | How often |
|---|---|---|---|
| Sources | "Connect my call system so calls flow in" | IT / admin | Once, then forget |
| Upload | "Get this batch of recordings in" | QA analyst | Occasional |
| Evaluation runs | "Score these calls against a scorecard" | QA manager | Constantly (the core loop) |
| Processing monitor | "Is the pipeline healthy?" | Ops | Ambient glance |

Consequences: the product's most valuable action (running an evaluation) is
buried as tab 3 of a utility page; one-time setup sits next to daily work; and a
real pipeline (connect → bring in → evaluate → watch) is presented as four flat,
unrelated siblings. There are also **two competing "start evaluation" surfaces**
— `Data › Evaluation runs › New run` and `Quality Setup › Assignment` — which
overlap and confuse.

## 2. Resolution (the core idea)

Don't fix the tab — **dissolve it**. Redistribute its pieces to places that
already make sense, and unify the whole flow around two concepts:

- **Batch** — the single unit of data in Claralens. A named, concrete set of
  interactions, created one of two ways (fetch or upload). Nothing else.
- **Assignment** — the single trigger for evaluation. `name + template + batch`.
  There is exactly one way to start evaluation, in one place.

Connecting a platform performs **ingestion only** — it never auto-evaluates.
Evaluation happens only when a user creates an Assignment pointing a template at
a batch. This matches the modern conversation-QA pattern (assign a scorecard to
a scope) while keeping the customer in explicit control.

## 3. End-to-end flow

```
Connect (API, in Admin)
   └─► Fetch with criteria ──┐
       (campaign · date ·    │
        duration · agent ·   ├─► "3,240 calls fit" ─► name ─► BATCH
        disposition ·        │
        frequency)           │
Upload files (single/bulk) ──┘

BATCH ──► Assignment (name + template + pick batch) ──► evaluation runs
                                                             │
                                                             ▼
                                            Interactions (results, filterable
                                                          BY ASSIGNMENT)
```

"Frequency" is a **fetch filter** that refines the date window (all time /
weekdays / weekends / weekly / monthly), *not* a schedule. Every fetch is a
**one-time snapshot** — for newer calls, fetch again into a new batch.

## 4. Target information architecture

### Sidebar

**Workspace** (operate & read — unchanged): Home · Interactions · Review · Insights

**Configure** (set it up):
- **Quality Setup** — templates / detectors / sampling / dictionaries.
  *(Assignment moves out of here.)*
- **Assignment** — *new top-level item.* New Assignment = name + template + batch.
- **Batches** — *replaces "Data & Ingestion".* Create and populate batches.
- **Admin** — users / retention / branding … **+ Connections** (configure
  dialer / bot / telephony APIs).

### Where each old piece lands

| Old (Data & Ingestion) | New home |
|---|---|
| Sources | **Admin › Connections** |
| Upload | **Batches** (batch subpage → Upload) |
| Fetch *(new capability)* | **Batches** (batch subpage → Fetch) |
| Evaluation runs | **Assignment** (name + template + batch) |
| Processing monitor | **Removed for now** (out of scope this pass) |

## 5. Surface behaviors

### 5.1 Batches (`/batches`)

- **List view**: one row per batch. Columns (indicative): name, origin
  (Fetched / Uploaded), interaction count, contents summary (campaigns, agents,
  channels, actors, date range, dispositions), populate status
  (Empty / Populating / Ready), and whether an assignment references it.
- **New batch** button → creates a batch (named at creation), then lands on the
  batch **subpage**.
- **Row click** → opens the batch **subpage**.

### 5.2 Batch subpage (`/batches/[id]`)

Where a batch is populated. Two mutually compatible ways to add data:

- **Fetch** — pick a **connection**, set criteria (campaign · date range ·
  call duration · agent · disposition · **frequency**), Claralens returns a
  **count preview** ("3,240 calls fit this description"), user confirms → the
  matching interactions are pulled into the batch.
- **Upload** — single file or bulk drop (WAV · MP3 · JSON · CSV), map to
  client / campaign / agent / channel / actor (auto-detected where possible),
  validate, add to the batch.

A batch may be populated by either method; the batch is the frozen result.

### 5.3 Assignment (`/assignment`)

- Pulled out of Quality Setup into its own Configure item.
- **New Assignment** builder: `assignment name` + `template` + `select batch`.
  No criteria re-entered here — the batch already carries them.
- Creating an assignment is the **only** action that triggers evaluation.
- List of existing assignments with status/results (each assignment against its
  batch is effectively the old "evaluation run").

### 5.4 Admin › Connections

- The old **Sources** surface moves here: connect / manage dialer, bot, and
  cloud-telephony APIs via connector cards, with per-connection health
  (connected / degraded / error), sync, and test actions.
- Connections are **ingestion inputs only** — a connection is what Fetch pulls
  from; it never evaluates on its own.

### 5.5 Interactions

- Add an **Assignment filter** to the existing filter set (alongside date /
  channel / actor / status / ZTP + search) so results can be sliced by the
  assignment that produced them.

## 6. Data model implications

- **`Batch`** (new): `id`, `name`, `origin: "fetch" | "upload"`,
  `connection?` (for fetch), `criteria?` (campaign / dateRange / duration /
  agent / disposition / frequency), `count`, `contents` summary, `status`,
  `createdBy`, `createdAt`.
- **`Assignment`** (new / promoted): `id`, `name`, `templateId`, `batchId`,
  `status`, results roll-up (evaluated / not-evaluable / failed).
- **Interaction** gains an `assignmentId` (nullable until evaluated) to power the
  Interactions assignment filter.
- Existing `ingestion.ts` (`SOURCES`, `RUNS`, `PROCESSING`, `UPLOAD_PREVIEW`)
  is refactored: `SOURCES` → Connections data (used by Admin); `UPLOAD_PREVIEW`
  → batch-subpage upload preview; `RUNS` → Assignment data; `PROCESSING`
  retired for now.

## 7. Explicitly out of scope (this pass)

- **Processing monitor / pipeline health** — removed for now; may return later as
  an Admin/ops surface.
- **Testing playground / manual "run once" execution** — dropped. Evaluation
  happens solely via Assignment. *(Note: the existing detector-level Playground
  inside Quality Setup is a different feature and is untouched.)*
- **Recurring / scheduled fetch** — not built; every fetch is a one-time
  snapshot.
- **Continuous auto-evaluation on connect** — explicitly not wanted; connect is
  ingestion only.

## 8. Migration notes

- `lib/data/nav.ts`: in the **Configure** group, add an **Assignment** item and
  replace the **Data & Ingestion** item with **Batches** (icon TBD, e.g.
  `dataset` / `inventory_2`). Admin stays.
- Delete the `/data` route + `DataView`; distribute its four functions
  (`Sources`, `Upload`, `Runs`, `Monitor`) to the new homes above.
- Move the current `Assignment` sub-tab out of `QualityView` into a standalone
  `/assignment` route; update the Assignment builder to `name + template + batch`.
- Add `/batches` and `/batches/[id]` routes.
- Extend Admin with a **Connections** sub-tab sourced from `SOURCES`.
- Add the Assignment filter to `InteractionsTable`.

## 9. Open details to settle during planning

- Exact batch-creation vs naming order (name at "New batch", vs name after
  populate) — spec assumes **name at creation**, populate on the subpage.
- Batch **contents summary** fields to display in the list row.
- Icons/labels for the new Batches and Assignment nav items.
- Whether an assignment may target **multiple** batches (spec assumes one).
