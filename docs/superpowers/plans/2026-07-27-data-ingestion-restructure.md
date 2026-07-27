# Data & Ingestion Restructure — Implementation Plan

> **For agentic workers:** Steps use checkbox (`- [ ]`) syntax for tracking.
>
> **Verification deviation (intentional):** This project has **no unit-test
> framework** and is **not a git repo**. Per prior phases, each task is verified
> by `npm --prefix claralens-next run build` being clean + preview-DOM checks —
> *not* pytest/TDD, and there are **no git commits**. This overrides the
> skill's default TDD/commit steps (user's established project pattern wins).

**Goal:** Dissolve the confusing "Data & Ingestion" tab by redistributing its
functions into a Batch-centric model: a **Batch** is the only unit of data
(created by Fetch or Upload), and an **Assignment** (`name + template + batch`)
is the only trigger for evaluation.

**Architecture:** New `Batches` surface (list + create/populate subpage) and a
standalone `Assignment` surface replace the old tab and the old
matrix-style Assignment. Connections (old "Sources") move into Admin.
Interactions gains an assignment filter. Data & Ingestion is deleted.

**Tech Stack:** Next.js 16 (App Router, SSG), React 19, Tailwind v4, TypeScript.
Reuses existing UI primitives (`Card`, `Chip`, `Modal`, `TableCard`, `SubTabs`,
`blocks.tsx`, `Toast`).

Spec: `docs/superpowers/specs/2026-07-27-data-ingestion-restructure-design.md`

---

## File Structure

**Create**
- `lib/data/batches.ts` — `Batch`, `FetchCriteria` types + `BATCHES` sample data + option lists.
- `lib/data/assignments.ts` — new `Assignment` type + `ASSIGNMENTS_LIST` sample.
- `components/batches/BatchesView.tsx` — list + "New batch" modal.
- `components/batches/BatchDetail.tsx` — subpage: Upload / Fetch to populate a batch.
- `components/assignment/AssignmentView.tsx` — assignment list + "New assignment" modal.
- `app/batches/page.tsx`, `app/batches/[id]/page.tsx` — routes (SSG).
- `app/assignment/page.tsx` — route.

**Modify**
- `lib/data/nav.ts` — Configure group: add Assignment, replace Data & Ingestion → Batches.
- `components/quality/QualityView.tsx` — remove the Assignment sub-tab.
- `components/admin/AdminView.tsx` — add a "Connections" sub-tab (ports old Sources).
- `components/interactions/InteractionsTable.tsx` — add assignment filter.
- `lib/types.ts` (or `lib/data/interactions.ts`) — add `assignment` to `Interaction` + tag rows.
- `lib/data/quality-config.ts` — remove the now-unused `ASSIGNMENTS`/`AssignmentDefault`/`AssignmentRow`.
- `lib/data/ingestion.ts` — drop `RUNS`/`PROCESSING` + their types; keep `SOURCES`, `UPLOAD_PREVIEW`.

**Delete**
- `app/data/page.tsx`, `components/data/DataView.tsx`, `components/quality/Assignment.tsx`.

---

## Task 1: Data models (batches + assignments)

**Files:**
- Create: `lib/data/batches.ts`
- Create: `lib/data/assignments.ts`

- [ ] **Step 1: Create `lib/data/batches.ts`**

```ts
import type { Actor, Channel } from "@/lib/types";

export type BatchOrigin = "fetch" | "upload";
export type BatchStatus = "ready" | "populating" | "empty";

export interface FetchCriteria {
  connection: string;   // e.g. "Genesys Cloud · Voice"
  dateFrom: string;     // "1 Jan 2026"
  dateTo: string;       // "1 Aug 2026"
  frequency: string;    // one of FREQUENCY_OPTIONS
  campaign: string;     // "All campaigns" | specific
  agent: string;        // "All agents" | specific
  disposition: string;  // "All dispositions" | specific
  minDuration: string;  // one of DURATION_OPTIONS
}

export interface Batch {
  id: string;
  name: string;
  origin: BatchOrigin;
  status: BatchStatus;
  count: number;
  campaigns: string[];
  channels: Channel[];
  actors: Actor[];
  dateRange: string;
  created: string;
  createdBy: string;
  assignedTo: string | null;  // assignment name, or null if not yet assigned
  criteria?: FetchCriteria;   // present when origin === "fetch"
}

// connections available to fetch from (mirrors connected SOURCES in ingestion.ts)
export const FETCH_CONNECTIONS = [
  "Genesys Cloud · Voice",
  "Twilio · SMS + WhatsApp",
  "Exotel · Voice",
  "S3 · call-recordings",
];
export const FREQUENCY_OPTIONS = ["All time", "Weekdays", "Weekends", "Weekly", "Monthly"];
export const DURATION_OPTIONS = ["Any duration", "Longer than 30s", "Longer than 1m", "Longer than 3m"];
export const CAMPAIGN_OPTIONS = ["All campaigns", "Collections · HDFC", "Sales · Airtel Postpaid", "Support · ICICI"];
export const AGENT_OPTIONS = ["All agents", "Rahul Verma", "Neha Joshi", "Deepa Rao", "Imran Sheikh"];
export const DISPOSITION_OPTIONS = ["All dispositions", "Promise to pay", "Callback", "Not interested", "Resolved", "No answer"];

export const BATCHES: Batch[] = [
  {
    id: "BATCH-1042", name: "HDFC Collections · Jul voice", origin: "fetch", status: "ready",
    count: 8420, campaigns: ["Collections · HDFC"], channels: ["voice"], actors: ["human"],
    dateRange: "1–23 Jul 2026", created: "23 Jul", createdBy: "Priya Menon", assignedTo: "Collections Q3 audit",
    criteria: { connection: "Genesys Cloud · Voice", dateFrom: "1 Jul 2026", dateTo: "23 Jul 2026", frequency: "All time", campaign: "Collections · HDFC", agent: "All agents", disposition: "All dispositions", minDuration: "Longer than 30s" },
  },
  {
    id: "BATCH-1041", name: "Airtel Sales · Jul voice", origin: "fetch", status: "ready",
    count: 2600, campaigns: ["Sales · Airtel Postpaid"], channels: ["voice"], actors: ["human"],
    dateRange: "1–23 Jul 2026", created: "23 Jul", createdBy: "Priya Menon", assignedTo: "Sales calibration",
    criteria: { connection: "Genesys Cloud · Voice", dateFrom: "1 Jul 2026", dateTo: "23 Jul 2026", frequency: "Weekdays", campaign: "Sales · Airtel Postpaid", agent: "All agents", disposition: "All dispositions", minDuration: "Any duration" },
  },
  {
    id: "BATCH-1039", name: "ICICI Support · WhatsApp export", origin: "upload", status: "ready",
    count: 920, campaigns: ["Support · ICICI"], channels: ["whatsapp"], actors: ["human", "bot"],
    dateRange: "10–22 Jul 2026", created: "22 Jul", createdBy: "Arjun Nair", assignedTo: null,
  },
  {
    id: "BATCH-1036", name: "Bot QA sample · mixed", origin: "fetch", status: "populating",
    count: 5200, campaigns: ["Support · ICICI"], channels: ["voice", "whatsapp", "sms"], actors: ["bot"],
    dateRange: "1–20 Jul 2026", created: "20 Jul", createdBy: "Priya Menon", assignedTo: null,
    criteria: { connection: "Twilio · SMS + WhatsApp", dateFrom: "1 Jul 2026", dateTo: "20 Jul 2026", frequency: "All time", campaign: "Support · ICICI", agent: "All agents", disposition: "All dispositions", minDuration: "Any duration" },
  },
  {
    id: "BATCH-1030", name: "Manual escalations upload", origin: "upload", status: "empty",
    count: 0, campaigns: [], channels: [], actors: [],
    dateRange: "—", created: "19 Jul", createdBy: "Arjun Nair", assignedTo: null,
  },
];
```

- [ ] **Step 2: Create `lib/data/assignments.ts`**

```ts
export type AssignmentStatus = "active" | "completed" | "draft";

export interface Assignment {
  id: string;
  name: string;
  template: string;
  batchId: string;
  batchName: string;
  status: AssignmentStatus;
  evaluated: number;
  notEval: number;
  failed: number;
  created: string;
}

export const ASSIGNMENTS_LIST: Assignment[] = [
  { id: "ASG-221", name: "Collections Q3 audit", template: "Collections v4", batchId: "BATCH-1042", batchName: "HDFC Collections · Jul voice", status: "completed", evaluated: 8180, notEval: 210, failed: 30, created: "23 Jul" },
  { id: "ASG-220", name: "Sales calibration", template: "Outbound Sales v2", batchId: "BATCH-1041", batchName: "Airtel Sales · Jul voice", status: "active", evaluated: 2510, notEval: 70, failed: 20, created: "23 Jul" },
  { id: "ASG-218", name: "Support email QA", template: "Support Email v1", batchId: "BATCH-1039", batchName: "ICICI Support · WhatsApp export", status: "draft", evaluated: 0, notEval: 0, failed: 0, created: "22 Jul" },
];
```

- [ ] **Step 3: Verify build**

Run: `npm --prefix claralens-next run build`
Expected: clean (new files compile; unused exports are not errors).

---

## Task 2: Batches surface

**Files:**
- Create: `components/batches/BatchesView.tsx`
- Create: `components/batches/BatchDetail.tsx`
- Create: `app/batches/page.tsx`
- Create: `app/batches/[id]/page.tsx`
- Modify: `lib/data/nav.ts`

- [ ] **Step 1: `BatchesView.tsx`** — client component.
  - `PageHead title="Batches" sub="Every set of interactions in Claralens — fetched from a connection or uploaded."`
  - `Hint` explaining a batch is created then populated.
  - Toolbar with a **"New batch"** button (right-aligned) → opens a `Modal` titled "New batch" with a single `TextInput` (batch name) + note "You'll add data by fetch or upload on the next screen." Confirm → `toast` + `router.push('/batches/BATCH-1042')` (prototype: routes to the first sample batch subpage).
  - `TableCard` listing `BATCHES`. Columns: **Batch** (name + id mono sub), **Origin** (`Chip` — `fetch`→blue with `cloud_download` icon, `upload`→purple with `upload_file`), **Contents** (count + campaigns/channels via `ChannelBadge`s), **Date range**, **Assignment** (`assignedTo` name or `Chip` "Unassigned"), **Status** (`ready`→green, `populating`→blue, `empty`→neutral). Row click → `router.push('/batches/'+b.id)`.

- [ ] **Step 2: `BatchDetail.tsx`** — client component, prop `batch: Batch`.
  - Back link → `/batches`. `PageHead` with batch name + id.
  - Summary strip (`MiniMetric` grid): count, origin, date range, assignment status.
  - **Mode switch** (`SubTabs` or segmented control): **Fetch** | **Upload**.
  - **Fetch panel:** a `Card` "Fetch from a connection" with `Field`+`Select` inputs: Connection (`FETCH_CONNECTIONS`), Date from / Date to (`TextInput`), Frequency (`FREQUENCY_OPTIONS`), Campaign (`CAMPAIGN_OPTIONS`), Agent (`AGENT_OPTIONS`), Disposition (`DISPOSITION_OPTIONS`), Min duration (`DURATION_OPTIONS`). A **"Preview matches"** button → shows a `Hint tone="amber"` "**3,240 calls** fit this description." then a primary **"Fetch into batch"** button → `toast`. (Prototype: count is a fixed sample number.)
  - **Upload panel:** port the dropzone + Mapping card + Validation-preview table from `components/data/DataView.tsx` `Upload()` (lines 101–164) verbatim, using existing `UPLOAD_PREVIEW`. Change the primary button copy to "Add {okN} to batch".

- [ ] **Step 3: Routes.**

`app/batches/page.tsx`:
```tsx
import { BatchesView } from "@/components/batches/BatchesView";
export default function Page() { return <BatchesView />; }
```

`app/batches/[id]/page.tsx` (SSG over sample batches; `params` is a Promise in Next 16):
```tsx
import { notFound } from "next/navigation";
import { BATCHES } from "@/lib/data/batches";
import { BatchDetail } from "@/components/batches/BatchDetail";

export function generateStaticParams() {
  return BATCHES.map((b) => ({ id: b.id }));
}
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const batch = BATCHES.find((b) => b.id === id);
  if (!batch) notFound();
  return <BatchDetail batch={batch} />;
}
```

- [ ] **Step 4: Update nav** — in `lib/data/nav.ts` Configure group, replace the `data` item with:
```ts
{ id: "batches", label: "Batches", icon: "dataset", href: "/batches", live: true },
```
(Leave `/data` route in place for now; nav no longer links it. Deleted in Task 6.)

- [ ] **Step 5: Verify** — `npm --prefix claralens-next run build` clean; preview `/batches` shows 5 rows; click a row → subpage renders with Fetch/Upload switch; "Preview matches" reveals the count hint.

---

## Task 3: Assignment surface

**Files:**
- Create: `components/assignment/AssignmentView.tsx`
- Create: `app/assignment/page.tsx`
- Modify: `lib/data/nav.ts`, `components/quality/QualityView.tsx`
- Delete: `components/quality/Assignment.tsx`

- [ ] **Step 1: `AssignmentView.tsx`** — client component.
  - `PageHead title="Assignment" sub="Point a template at a batch to evaluate it. This is the only trigger for evaluation."`
  - `MiniMetric` row: active / completed / draft counts from `ASSIGNMENTS_LIST`.
  - `TableCard` "Assignments" with `action` = **"New assignment"** button → `Modal` "New assignment" containing three `Field`s: **Name** (`TextInput`), **Template** (`Select` over `ALL_TEMPLATE_NAMES` from `@/lib/data/quality-config`), **Batch** (`Select` over `BATCHES.map(b => b.name)` from `@/lib/data/batches`). Confirm → `toast` "Assignment created — evaluating {batch} (prototype)".
  - Table columns: **Assignment** (name + id), **Template** (`Chip`), **Batch** (batchName), **Results** (`{evaluated} ✓ · {notEval} n/e · {failed} ✗`), **Status** (`active`→blue, `completed`→green, `draft`→neutral).

- [ ] **Step 2: Route** — `app/assignment/page.tsx`:
```tsx
import { AssignmentView } from "@/components/assignment/AssignmentView";
export default function Page() { return <AssignmentView />; }
```

- [ ] **Step 3: Nav** — add to Configure group **before** `batches`:
```ts
{ id: "assignment", label: "Assignment", icon: "assignment_turned_in", href: "/assignment", live: true },
```

- [ ] **Step 4: Remove old Assignment from Quality Setup** — in `QualityView.tsx`: delete the `assignment` entry from `TABS`, the `import { Assignment }` line, and the `{tab === "assignment" && <Assignment />}` render. Change the default tab if needed (keep `"detectors"`). Delete `components/quality/Assignment.tsx`.

- [ ] **Step 5: Verify** — build clean; `/assignment` lists 3 rows + New-assignment modal works; `/quality` no longer shows an Assignment tab.

---

## Task 4: Admin — Connections sub-tab

**Files:**
- Modify: `components/admin/AdminView.tsx`

- [ ] **Step 1: Add a Connections tab.** In `AdminView.tsx`:
  - Add `{ id: "connections", label: "Connections", icon: "cable" }` to `TABS` (first, before Users).
  - Add `{tab === "connections" && <Connections />}` to the render switch; default `useState("connections")`.
  - Add a `Connections()` component that ports the **Sources** card grid from `components/data/DataView.tsx` `Sources()` (lines 58–99): renders `SOURCES` with status dot, `SRC_STATUS` chip, sync/reconnect/test buttons. Copy the `SRC_STATUS`/`SRC_DOT` maps and `TplCard` wrapper into AdminView (or inline). Add a leading `Hint`: "Connect dialers, telephony, and bot platforms. Connecting brings data in — evaluation happens only via Assignment."

- [ ] **Step 2: Verify** — build clean; `/admin` opens on Connections showing 6 source cards; Reconnect on the errored "Zoho Desk · Email" fires a toast.

---

## Task 5: Interactions — assignment filter

**Files:**
- Modify: `lib/types.ts` (add field), `lib/data/interactions.ts` (tag rows), `components/interactions/InteractionsTable.tsx`

- [ ] **Step 1: Type** — add `assignment?: string;` to the `Interaction` interface in `lib/types.ts`.

- [ ] **Step 2: Tag data** — in `lib/data/interactions.ts`, add `assignment` to each row by mapping campaign→assignment name: `Collections · HDFC` → `"Collections Q3 audit"`; `Sales · Airtel*` → `"Sales calibration"`; `Support · ICICI` email → `"Support email QA"`; everything else → leave `undefined`. (Read the file first; edit each object literal.)

- [ ] **Step 3: Filter UI** — in `InteractionsTable.tsx`:
  - Add `assignment: string | null` to `Filters` and `EMPTY` (`null`).
  - Build the option list: `const ASSIGNMENT_OPTIONS = Array.from(new Set(interactions.map(r => r.assignment).filter(Boolean))) as string[];`
  - In the filter row builder, add `if (filters.assignment && r.assignment !== filters.assignment) return false;`
  - Add to `activeCount`: `+ (filters.assignment ? 1 : 0)`.
  - In the popover, add a `FilterGroup label="Assignment"` rendering a `FilterPill` per option (icon `assignment_turned_in`), toggling via `toggle("assignment", opt)`.

- [ ] **Step 4: Verify** — build clean; preview `/interactions`, open More filters, pick an assignment → row count narrows; count badge increments; Clear all resets.

---

## Task 6: Remove Data & Ingestion + cleanup

**Files:**
- Delete: `app/data/page.tsx`, `components/data/DataView.tsx`
- Modify: `lib/data/ingestion.ts`, `lib/data/quality-config.ts`

- [ ] **Step 1: Delete** `app/data/page.tsx` and `components/data/DataView.tsx`.

- [ ] **Step 2: Trim `ingestion.ts`** — remove the `Run` interface, `RUNS`, and `PROCESSING` (+ its inline shape). Keep `Source`/`SOURCES` and `UploadPreviewRow`/`UPLOAD_PREVIEW` (now consumed by Admin Connections and BatchDetail Upload respectively). Verify no remaining importer references `RUNS`/`PROCESSING` (`grep`).

- [ ] **Step 3: Trim `quality-config.ts`** — remove `ASSIGNMENTS`, `AssignmentDefault`, `AssignmentRow` (the old matrix, no longer rendered). Keep `ALL_TEMPLATE_NAMES` (used by the new Assignment modal), `SAMPLING_RULES`, `DICTIONARIES`, `SEVERITY`.

- [ ] **Step 4: Verify** — `npm --prefix claralens-next run build` clean (confirms nothing imports the deleted `/data`, `Assignment`, `RUNS`, `PROCESSING`, or old `ASSIGNMENTS`). Preview: nav shows Configure = Quality Setup · Assignment · Batches · Admin; `/data` 404s; all new surfaces render.

---

## Self-Review

**Spec coverage:** Connections→Admin (T4), Upload+Fetch→Batches (T2), Evaluation runs→Assignment (T3), Processing monitor removed (T6), Interactions assignment filter (T5), nav restructure (T2/T3), batch create-then-populate (T2), fetch criteria incl. frequency (T1/T2), data model Batch/Assignment/Interaction.assignment (T1/T5). All spec sections mapped. ✎

**Placeholder scan:** No "TBD/handle edge cases" — deferred items (icons chosen: `dataset`, `assignment_turned_in`, `cable`; batch naming = at-creation) are decided here.

**Type consistency:** `Batch`/`FetchCriteria`/`Assignment` field names used identically across T1→T2→T3→T5; `assignment?: string` on Interaction matches the filter in T5; `assignedTo` (batch→assignment name) vs `assignment` (interaction→assignment name) are deliberately distinct fields.
