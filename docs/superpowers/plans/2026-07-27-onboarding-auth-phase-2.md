# Onboarding & Auth — Phase 2 (Empty Home + guided checklist) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** When a first-run admin lands on Home, show a welcome + 5-step guided checklist (deep-linking into the real screens) instead of the populated dashboard; make the checklist resumable, skippable, and dismissible, with a "use sample data" shortcut and a compact progress card once data exists.

**Architecture:** The Phase 1 `OnboardingProvider` is upgraded from `{mode}` to full progress state (`completed`/`skipped`/`dismissed`/`sampleDataLoaded`) persisted as one JSON blob, exposing a derived `workspaceHasData`. Home is split: `app/page.tsx` renders a client `HomeView` that branches on onboarding state → `FirstRunHome` (welcome + full checklist) or the existing dashboard, now extracted verbatim into `PopulatedHome` (with an optional `topSlot` for the compact `GettingStartedCard`). One `OnboardingChecklist` component renders both the full and compact variants (DRY).

**Tech Stack:** Next.js 16.2 (App Router, Turbopack), React 19, Tailwind v4, existing primitives (`ButtonLink`, `Card`/`CardHead`, `Icon`, `clsx`). The `brand` (purple) Button variant from Phase 1 is reused.

**Verification note:** No unit-test framework in this project (scripts are only `dev`/`build`/`lint`). Verify each task with `npm run build` (clean) + DOM checks against the running dev server on http://localhost:3000 (USER/harness-run — do NOT start a second one; attach with `preview_start { url: "http://localhost:3000/..." }`). This matches every prior phase. Do not add a test runner.

**Next 16 note (AGENTS.md):** breaking changes vs. training data; `params` is a Promise. No new dynamic routes here, but keep client/server boundaries correct (`"use client"` on anything using hooks/context).

**Hydration note:** The provider initializes to defaults (`mode:"normal"`, empty progress) on the server AND on the first client render, then hydrates from `localStorage` in a post-mount effect. So SSR and first client render agree (no mismatch); a first-run user briefly sees the populated Home for one frame before it flips to `FirstRunHome`. This is acceptable and is the same pattern Phase 1 used.

**Design tokens available** (already in `globals.css` `@theme`): `bg-primary` (#7c6cd6 purple), `bg-navy`, `bg-muted`, `bg-card`, `border-border`, `border-divider`, `text-title`, `text-body`, `text-faint`, `shadow-e1`, `shadow-e2`, gradient `from-navy to-primary`.

---

## File Structure

**Modify:**
- `lib/types.ts` — add `OnboardingStep`.
- `lib/data/onboarding.ts` — add `ONBOARDING_STEPS`.
- `components/onboarding/OnboardingProvider.tsx` — upgrade to full progress state + actions + `workspaceHasData`.
- `app/page.tsx` — becomes a thin wrapper that renders `<HomeView />`.

**Create:**
- `components/home/PopulatedHome.tsx` — the existing dashboard JSX (moved from `app/page.tsx`), with an optional `topSlot` prop.
- `components/home/HomeView.tsx` — client; branches on onboarding state.
- `components/home/FirstRunHome.tsx` — client; welcome hero + progress + full checklist + empty-state note.
- `components/home/OnboardingChecklist.tsx` — client; renders the 5 steps in `"full"` or `"compact"` variant.
- `components/home/GettingStartedCard.tsx` — client; compact, collapsible, dismissible progress card for the populated Home.

**Consumers of `OnboardingProvider` unchanged but still valid:** Phase 1's `SignInForm`/`AcceptInviteForm` call `setFirstRun()`/`reset()` — both remain in the upgraded context.

---

## Task 1: Onboarding step type + data

**Files:**
- Modify: `lib/types.ts`
- Modify: `lib/data/onboarding.ts`

- [ ] **Step 1: Add `OnboardingStep` to `lib/types.ts`** (append after the existing `Invite` type)

```ts
export type OnboardingStepId =
  | "connect"
  | "batch"
  | "template"
  | "assignment"
  | "results";

export type OnboardingStep = {
  id: OnboardingStepId;
  title: string;
  description: string;
  ctaLabel: string;
  route: string;
  icon: string;
  estMinutes: number;
};
```

- [ ] **Step 2: Append `ONBOARDING_STEPS` to `lib/data/onboarding.ts`**

Update the import line at the top to include the new type:

```ts
import type { DemoPersona, Invite, OnboardingStep } from "@/lib/types";
```

Append at the end of the file:

```ts
export const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: "connect",
    title: "Connect a data source",
    description: "Link a call/chat source so Claralens can ingest interactions.",
    ctaLabel: "Connect a source",
    route: "/admin",
    icon: "cable",
    estMinutes: 5,
  },
  {
    id: "batch",
    title: "Create your first batch",
    description: "Fetch a set of interactions to evaluate, or upload a file.",
    ctaLabel: "Create a batch",
    route: "/batches",
    icon: "dataset",
    estMinutes: 3,
  },
  {
    id: "template",
    title: "Set up a scoring template",
    description: "Clone a prebuilt template or build your own scorecard.",
    ctaLabel: "Set up a template",
    route: "/quality",
    icon: "rule",
    estMinutes: 4,
  },
  {
    id: "assignment",
    title: "Create an assignment",
    description: "Pair a template with a batch to trigger evaluation.",
    ctaLabel: "Create an assignment",
    route: "/assignment",
    icon: "assignment",
    estMinutes: 2,
  },
  {
    id: "results",
    title: "See your first results",
    description: "Review scored interactions and your quality picture.",
    ctaLabel: "View results",
    route: "/interactions",
    icon: "insights",
    estMinutes: 1,
  },
];
```

- [ ] **Step 3: Build to verify types compile**

Run: `npm --prefix "C:/Users/Anchit/Desktop/Claralens/claralens-next" run build`
Expected: clean build, no TS errors. (All step `icon` values — `cable`, `dataset`, `rule`, `assignment`, `insights` — are valid Material Symbols Rounded glyphs.)

- [ ] **Step 4: Commit**

```bash
git add lib/types.ts lib/data/onboarding.ts
git commit -m "feat(onboarding): add OnboardingStep type + ONBOARDING_STEPS data"
```

---

## Task 2: Upgrade OnboardingProvider to full progress state

**Files:**
- Modify: `components/onboarding/OnboardingProvider.tsx` (replace the whole file)

- [ ] **Step 1: Replace `components/onboarding/OnboardingProvider.tsx` with the full-state version**

```tsx
"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { OnboardingMode, OnboardingStepId } from "@/lib/types";

const STORAGE_KEY = "claralens.onboarding";

type Persisted = {
  mode: OnboardingMode;
  completed: OnboardingStepId[];
  skipped: OnboardingStepId[];
  leftFirstRun: boolean;
  cardDismissed: boolean;
  sampleDataLoaded: boolean;
};

const DEFAULT: Persisted = {
  mode: "normal",
  completed: [],
  skipped: [],
  leftFirstRun: false,
  cardDismissed: false,
  sampleDataLoaded: false,
};

type OnboardingCtx = {
  mode: OnboardingMode;
  completed: Set<OnboardingStepId>;
  skipped: Set<OnboardingStepId>;
  leftFirstRun: boolean;
  cardDismissed: boolean;
  sampleDataLoaded: boolean;
  /** true once there is data to show (sample data loaded, or an assignment created) */
  workspaceHasData: boolean;
  setFirstRun: () => void;
  reset: () => void;
  completeStep: (id: OnboardingStepId) => void;
  skipStep: (id: OnboardingStepId) => void;
  loadSampleData: () => void;
  /** leave the full-screen first-run takeover, keeping the resumable compact card */
  leaveFirstRun: () => void;
  /** hide the compact progress card entirely */
  dismissCard: () => void;
};

const Ctx = createContext<OnboardingCtx | null>(null);

export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<Persisted>(DEFAULT);

  // Hydrate from localStorage after mount (avoids SSR/client hydration mismatch).
  useEffect(() => {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as Partial<Persisted>;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setState({
        ...DEFAULT,
        ...parsed,
        completed: parsed.completed ?? [],
        skipped: parsed.skipped ?? [],
      });
    } catch {
      /* ignore malformed storage */
    }
  }, []);

  function update(next: Persisted) {
    setState(next);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }

  const value: OnboardingCtx = {
    mode: state.mode,
    completed: new Set(state.completed),
    skipped: new Set(state.skipped),
    leftFirstRun: state.leftFirstRun,
    cardDismissed: state.cardDismissed,
    sampleDataLoaded: state.sampleDataLoaded,
    workspaceHasData:
      state.sampleDataLoaded || state.completed.includes("assignment"),
    setFirstRun: () => update({ ...DEFAULT, mode: "firstrun" }),
    reset: () => update(DEFAULT),
    completeStep: (id) =>
      update({
        ...state,
        completed: Array.from(new Set([...state.completed, id])),
        skipped: state.skipped.filter((s) => s !== id),
      }),
    skipStep: (id) =>
      update({
        ...state,
        skipped: Array.from(new Set([...state.skipped, id])),
        completed: state.completed.filter((c) => c !== id),
      }),
    loadSampleData: () =>
      update({
        ...state,
        sampleDataLoaded: true,
        completed: Array.from(new Set([...state.completed, "connect"])),
        skipped: state.skipped.filter((s) => s !== "connect"),
      }),
    leaveFirstRun: () => update({ ...state, leftFirstRun: true }),
    dismissCard: () => update({ ...state, cardDismissed: true }),
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useOnboarding(): OnboardingCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useOnboarding must be used within OnboardingProvider");
  return ctx;
}
```

Note: `setFirstRun()` now resets progress to a fresh empty workspace (so the "New admin" demo persona and first-admin invite are repeatable). `loadSampleData()` also marks the `connect` step done (sample data satisfies "connect a source"). The storage key changed from `claralens.onboarding.mode` to `claralens.onboarding` — old Phase-1 values are simply ignored (prototype; no migration needed).

- [ ] **Step 2: Build to verify**

Run: `npm --prefix "C:/Users/Anchit/Desktop/Claralens/claralens-next" run build`
Expected: clean build. Phase 1's `SignInForm`/`AcceptInviteForm` still compile (they only use `setFirstRun`/`reset`, both still present).

- [ ] **Step 3: Commit**

```bash
git add components/onboarding/OnboardingProvider.tsx
git commit -m "feat(onboarding): upgrade provider to full progress state + workspaceHasData"
```

---

## Task 3: Extract PopulatedHome + HomeView wrapper (parity first)

**Files:**
- Create: `components/home/PopulatedHome.tsx`
- Create: `components/home/HomeView.tsx`
- Modify: `app/page.tsx`

- [ ] **Step 1: Copy the current Home into `components/home/PopulatedHome.tsx`**

Copy `app/page.tsx` verbatim to `components/home/PopulatedHome.tsx` (the `@/...` imports remain valid from the new location), then apply exactly these edits to the copy:

1. Change the function signature from:
   ```tsx
   export default function HomePage() {
   ```
   to:
   ```tsx
   export function PopulatedHome({ topSlot }: { topSlot?: React.ReactNode }) {
   ```
2. Immediately after the opening `<>` of the returned fragment, render the slot as the first child:
   ```tsx
     return (
       <>
         {topSlot}
         <PageHead
   ```

Do not change anything else in the copied file (all imports, the metric cards, charts, queues, saved views, recents stay identical).

- [ ] **Step 2: Create `components/home/HomeView.tsx`** (parity version — renders PopulatedHome only for now)

```tsx
"use client";

import { PopulatedHome } from "@/components/home/PopulatedHome";

export function HomeView() {
  return <PopulatedHome />;
}
```

- [ ] **Step 3: Replace `app/page.tsx` with the thin wrapper**

```tsx
import { HomeView } from "@/components/home/HomeView";

export default function HomePage() {
  return <HomeView />;
}
```

- [ ] **Step 4: Build + DOM parity check**

Run: `npm --prefix "C:/Users/Anchit/Desktop/Claralens/claralens-next" run build`
Expected: clean build; `/` still listed.
Then attach: `preview_start { url: "http://localhost:3000/" }` and `read_page`. Confirm Home renders exactly as before — "Good morning, …" heading, the 6 metric cards, "Org quality score — 12 weeks" chart, "ZTP flags awaiting review", "Queue health", "Saved views", "Recently opened". No visual change (this task is a pure refactor).

- [ ] **Step 5: Commit**

```bash
git add components/home/PopulatedHome.tsx components/home/HomeView.tsx app/page.tsx
git commit -m "refactor(home): extract PopulatedHome, route Home through HomeView"
```

---

## Task 4: OnboardingChecklist + FirstRunHome, wired for first-run

**Files:**
- Create: `components/home/OnboardingChecklist.tsx`
- Create: `components/home/FirstRunHome.tsx`
- Modify: `components/home/HomeView.tsx`

- [ ] **Step 1: Create `components/home/OnboardingChecklist.tsx`**

```tsx
"use client";

import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { clsx } from "@/lib/clsx";
import { ONBOARDING_STEPS } from "@/lib/data/onboarding";
import { useOnboarding } from "@/components/onboarding/OnboardingProvider";

export function OnboardingChecklist({
  variant = "full",
}: {
  variant?: "full" | "compact";
}) {
  const { completed, skipped, completeStep, skipStep, loadSampleData } =
    useOnboarding();
  const compact = variant === "compact";

  return (
    <ol className={compact ? "flex flex-col" : "flex flex-col gap-3"}>
      {ONBOARDING_STEPS.map((step, i) => {
        const done = completed.has(step.id);
        const isSkipped = skipped.has(step.id);
        return (
          <li
            key={step.id}
            className={clsx(
              compact
                ? "flex items-center gap-3 border-b border-divider py-2.5 last:border-none"
                : "flex gap-3.5 rounded-2xl border border-border bg-card p-4 shadow-e1",
            )}
          >
            {/* indicator */}
            <div
              className={clsx(
                "grid shrink-0 place-items-center rounded-full",
                compact ? "size-6" : "mt-0.5 size-8",
                done
                  ? "bg-primary text-white"
                  : isSkipped
                    ? "bg-muted text-faint"
                    : "border border-border bg-white text-body",
              )}
            >
              {done ? (
                <Icon name="check" size={compact ? 15 : 18} />
              ) : (
                <span className={compact ? "text-[11px] font-bold" : "text-[13px] font-bold"}>
                  {i + 1}
                </span>
              )}
            </div>

            {/* body */}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className={clsx("font-semibold text-title", compact ? "text-[13px]" : "text-[14px]")}>
                  {step.title}
                </span>
                {!compact && <span className="text-[11px] text-faint">· {step.estMinutes} min</span>}
                {isSkipped && (
                  <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-faint">
                    Skipped
                  </span>
                )}
              </div>
              {!compact && <p className="mt-0.5 text-[12.5px] text-body">{step.description}</p>}

              {!done && (
                <div className={clsx("flex flex-wrap items-center gap-x-3 gap-y-1.5", compact ? "mt-1" : "mt-2.5")}>
                  <ButtonLink
                    href={step.route}
                    size="sm"
                    variant={compact ? "ghost" : "brand"}
                    icon={step.icon}
                  >
                    {step.ctaLabel}
                  </ButtonLink>
                  {!compact && (
                    <>
                      <button
                        onClick={() => completeStep(step.id)}
                        className="text-[12px] font-semibold text-primary hover:underline"
                      >
                        Mark done
                      </button>
                      {!isSkipped && (
                        <button
                          onClick={() => skipStep(step.id)}
                          className="text-[12px] font-medium text-faint hover:underline"
                        >
                          Skip
                        </button>
                      )}
                      {step.id === "connect" && (
                        <button
                          onClick={loadSampleData}
                          className="text-[12px] font-semibold text-primary hover:underline"
                        >
                          Use sample data
                        </button>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>

            {compact && done && (
              <Icon name="check_circle" filled size={18} className="text-primary" />
            )}
          </li>
        );
      })}
    </ol>
  );
}
```

- [ ] **Step 2: Create `components/home/FirstRunHome.tsx`**

```tsx
"use client";

import { Icon } from "@/components/ui/Icon";
import { OnboardingChecklist } from "@/components/home/OnboardingChecklist";
import { useOnboarding } from "@/components/onboarding/OnboardingProvider";
import { ONBOARDING_STEPS } from "@/lib/data/onboarding";
import { CURRENT_USER } from "@/lib/data/nav";

export function FirstRunHome() {
  const { completed, leaveFirstRun } = useOnboarding();
  const firstName = CURRENT_USER.name.split(" ")[0];
  const doneCount = ONBOARDING_STEPS.filter((s) => completed.has(s.id)).length;
  const pct = Math.round((doneCount / ONBOARDING_STEPS.length) * 100);

  return (
    <div className="mx-auto max-w-[760px] py-4">
      <div className="flex items-start gap-3.5">
        <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-navy to-primary text-white shadow-e2">
          <Icon name="rocket_launch" filled size={26} />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-[24px] font-bold tracking-[-0.4px] text-title">
            Welcome to Claralens, {firstName} 👋
          </h1>
          <p className="mt-1 text-[14px] text-body">
            Let&apos;s get your first conversations evaluated. Five quick steps and you&apos;ll
            see your quality picture.
          </p>
        </div>
      </div>

      {/* progress */}
      <div className="mt-5 flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
        <span className="whitespace-nowrap text-[12px] font-semibold text-body">
          {doneCount} of {ONBOARDING_STEPS.length}
        </span>
      </div>

      {/* checklist */}
      <div className="mt-5">
        <OnboardingChecklist variant="full" />
      </div>

      {/* empty-state note + dismiss */}
      <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-dashed border-border bg-card px-4 py-3">
        <span className="text-[12.5px] text-body">
          <Icon name="info" size={16} className="mr-1.5 -mt-0.5 inline text-faint" />
          No evaluations yet — finish setup to see your quality trends.
        </span>
        <button
          onClick={leaveFirstRun}
          className="whitespace-nowrap text-[12px] font-semibold text-primary hover:underline"
        >
          Explore on my own
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Wire `HomeView` to show FirstRunHome for a fresh first-run**

Replace `components/home/HomeView.tsx` with:

```tsx
"use client";

import { PopulatedHome } from "@/components/home/PopulatedHome";
import { FirstRunHome } from "@/components/home/FirstRunHome";
import { useOnboarding } from "@/components/onboarding/OnboardingProvider";
import { ONBOARDING_STEPS } from "@/lib/data/onboarding";

export function HomeView() {
  const { mode, workspaceHasData, leftFirstRun, completed, skipped } = useOnboarding();

  const allResolved = ONBOARDING_STEPS.every(
    (s) => completed.has(s.id) || skipped.has(s.id),
  );
  const onboarding = mode === "firstrun" && !allResolved;
  const showFull = onboarding && !workspaceHasData && !leftFirstRun;

  if (showFull) return <FirstRunHome />;
  return <PopulatedHome />;
}
```

- [ ] **Step 4: Build + DOM check the first-run experience**

Run: `npm --prefix "C:/Users/Anchit/Desktop/Claralens/claralens-next" run build`
Expected: clean build.
Then attach to `http://localhost:3000/signin`, and trigger the first-run state (either click the "New admin (first run)" demo persona, or in the console run `localStorage.setItem("claralens.onboarding", JSON.stringify({mode:"firstrun",completed:[],skipped:[],dismissed:false,sampleDataLoaded:false}))` then navigate to `/`). `read_page` on `/` and confirm: "Welcome to Claralens, … 👋", a "0 of 5" progress row, five checklist cards each with a CTA + "Mark done" + "Skip" (step 1 also "Use sample data"), and the "Explore on my own" note. The populated dashboard (metric cards/charts) must NOT be shown.

- [ ] **Step 5: Commit**

```bash
git add components/home/OnboardingChecklist.tsx components/home/FirstRunHome.tsx components/home/HomeView.tsx
git commit -m "feat(home): first-run empty Home with welcome + 5-step checklist"
```

---

## Task 5: GettingStartedCard + full HomeView branching

**Files:**
- Create: `components/home/GettingStartedCard.tsx`
- Modify: `components/home/HomeView.tsx`

- [ ] **Step 1: Create `components/home/GettingStartedCard.tsx`**

```tsx
"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { OnboardingChecklist } from "@/components/home/OnboardingChecklist";
import { useOnboarding } from "@/components/onboarding/OnboardingProvider";
import { ONBOARDING_STEPS } from "@/lib/data/onboarding";

export function GettingStartedCard() {
  const { completed, dismissCard } = useOnboarding();
  const [open, setOpen] = useState(true);

  const doneCount = ONBOARDING_STEPS.filter((s) => completed.has(s.id)).length;
  const pct = Math.round((doneCount / ONBOARDING_STEPS.length) * 100);

  return (
    <div className="mb-4 rounded-2xl border border-border bg-card shadow-e1">
      <div className="flex items-center gap-3 px-4 py-3">
        <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-navy to-primary text-white">
          <Icon name="rocket_launch" filled size={18} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[13px] font-bold text-title">Finish setting up Claralens</div>
          <div className="mt-1 flex items-center gap-2">
            <div className="h-1.5 w-40 max-w-[45vw] overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
            </div>
            <span className="text-[11px] font-semibold text-body">
              {doneCount} of {ONBOARDING_STEPS.length}
            </span>
          </div>
        </div>
        <button
          onClick={() => setOpen((o) => !o)}
          className="grid size-8 place-items-center rounded-lg text-faint hover:bg-muted"
          aria-label={open ? "Collapse" : "Expand"}
        >
          <Icon name={open ? "expand_less" : "expand_more"} size={20} />
        </button>
        <button
          onClick={dismissCard}
          className="grid size-8 place-items-center rounded-lg text-faint hover:bg-muted"
          aria-label="Dismiss setup"
        >
          <Icon name="close" size={18} />
        </button>
      </div>
      {open && (
        <div className="border-t border-divider px-4 py-2">
          <OnboardingChecklist variant="compact" />
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Wire the compact card into `HomeView`**

Replace `components/home/HomeView.tsx` with:

```tsx
"use client";

import { PopulatedHome } from "@/components/home/PopulatedHome";
import { FirstRunHome } from "@/components/home/FirstRunHome";
import { GettingStartedCard } from "@/components/home/GettingStartedCard";
import { useOnboarding } from "@/components/onboarding/OnboardingProvider";
import { ONBOARDING_STEPS } from "@/lib/data/onboarding";

export function HomeView() {
  const { mode, workspaceHasData, leftFirstRun, cardDismissed, completed, skipped } =
    useOnboarding();

  const allResolved = ONBOARDING_STEPS.every(
    (s) => completed.has(s.id) || skipped.has(s.id),
  );
  const onboarding = mode === "firstrun" && !allResolved;
  // Full-screen takeover: fresh first-run, no data yet, and the user hasn't left it.
  const showFull = onboarding && !workspaceHasData && !leftFirstRun;
  // Compact card: onboarding still in progress, not in the takeover, not dismissed.
  const showCard = onboarding && !showFull && !cardDismissed;

  if (showFull) return <FirstRunHome />;
  return <PopulatedHome topSlot={showCard ? <GettingStartedCard /> : null} />;
}
```

- [ ] **Step 3: Build + DOM check the three transitions**

Run: `npm --prefix "C:/Users/Anchit/Desktop/Claralens/claralens-next" run build`
Expected: clean build.
Then, starting from a fresh first-run state on `/` (see Task 4 Step 4), verify via the preview + `javascript_tool` clicks (the `computer` tool's coordinate clicks are unreliable in this preview — use `element.click()` on the resolved node, as in Phase 1):

- **Use sample data:** click "Use sample data" on step 1 → Home flips to the **populated dashboard** with the compact "Finish setting up Claralens — 1 of 5" card pinned at top (step "connect" shows done in the compact list). `workspaceHasData` is now true.
- **Explore on my own:** reset to fresh first-run, click "Explore on my own" → populated dashboard + compact card (progress 0 of 5). Confirm the compact card's collapse (`expand_less`) toggles the list and the "×" dismiss removes the card (after dismiss, reload `/` → card gone, dashboard only).
- **Graduation:** from a state with the card showing, mark all 5 steps done (via the checklist, or set `localStorage["claralens.onboarding"]` completed to all 5 ids and reload) → the compact card disappears and Home is the plain populated dashboard.

- [ ] **Step 4: Commit**

```bash
git add components/home/GettingStartedCard.tsx components/home/HomeView.tsx
git commit -m "feat(home): compact GettingStartedCard + full onboarding branching"
```

---

## Task 6: End-to-end verification pass

**Files:** none (verification only).

- [ ] **Step 1: Final clean build**

Run: `npm --prefix "C:/Users/Anchit/Desktop/Claralens/claralens-next" run build`
Expected: no errors; `/` still listed (static).

- [ ] **Step 2: Full persona walk-through** on the running dev server:
  - `/signin` → **Returning admin** → `/` shows the normal populated dashboard, no card (mode normal).
  - `/signin` → **New admin (first run)** → `/` shows `FirstRunHome` (welcome + checklist, 0 of 5, no dashboard).
  - From that first-run Home: **Mark done** on a couple of steps → progress bar advances; **Skip** a step → shows "Skipped"; state survives a reload of `/` (localStorage persistence).
  - **Use sample data** → dashboard + compact card; **dismiss** the card → reload → card gone.
  - `/signin` → **Accept an invite** (`/invite/acme-admin`) → Join → first-admin invite lands on `FirstRunHome` (since `firstAdmin: true` → `setFirstRun`).

- [ ] **Step 3: Confirm no regressions** — normal-mode `/` is byte-for-byte the old dashboard (no card, no layout shift); other routes unaffected.

- [ ] **Step 4: Commit (only if verification required tweaks)**

```bash
git add -A
git commit -m "chore(home): phase-2 verification pass" || echo "nothing to commit"
```

---

## Phase 2 done — deferred to later phases

- **Phase 3:** invited-teammate welcome banner on the populated Home (role-aware quick links); superadmin "Provision tenant → invite sent" loop; remove the sidebar-foot backdoor (`components/shell/Sidebar.tsx`); `Tenant` gains `"Pending setup"` status.
- **Phase 4:** deeper empty states on `PopulatedHome` when `!workspaceHasData` (currently the empty-state feel lives in `FirstRunHome`; the dismissed-but-no-data path still shows the dummy dashboard); responsive/copy polish; a Profile "Demo → reset onboarding" control that calls `reset()`.

Note: real per-step auto-completion (detecting the user actually created a batch, etc.) is intentionally NOT built — steps are marked via explicit "Mark done"/"Use sample data" controls, which is appropriate for a dummy-data prototype.
