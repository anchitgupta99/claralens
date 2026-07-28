# Onboarding & Auth — Phase 3 (Teammate welcome + provisioning loop + superadmin separation) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Close the onboarding loop — an invited teammate lands on a populated Home with a role-aware welcome banner; the superadmin "Provision tenant" flow ends on an "Invite sent" state whose link actually opens the new admin's accept-invite screen; the sidebar-foot superadmin backdoor is removed; provisioned tenants show as "Pending setup".

**Architecture:** Provisioning writes a generated invite into a client-side pending-invites store (localStorage); the `/invite/[token]` page resolves invites on the CLIENT (static `INVITES` + pending store) so a freshly provisioned admin's invite renders with the right workspace/email. The onboarding provider gains a `joined` field (set by the teammate accept path) that drives a dismissible `TeammateWelcome` banner on Home. Superadmin `Tenants` gains client state to append provisioned tenants with a new `"pending"` status. The `Sidebar` foot backdoor is deleted (superadmin is reachable only via `/platform`).

**Tech Stack:** Next.js 16.2 (App Router, Turbopack), React 19, Tailwind v4, existing primitives (`Button`/`ButtonLink`, `Modal`/`Field`/`Select`/`TextInput`, `Icon`, `Chip`, `Hint`, `useToast`). Reuses the Phase 1 `brand` Button variant and Phase 2 `OnboardingProvider`/`HomeView`.

**Verification note:** No unit-test framework (scripts: `dev`/`build`/`lint` only). Verify each task with `npm run build` clean + DOM checks against the dev server on http://localhost:3000 (harness-run — do NOT start a second; attach with `preview_start { url: "http://localhost:3000/..." }`, and if :3000 is down, `preview_start { name: "claralens-next" }` to restart). `computer` coordinate-clicks are unreliable here — resolve elements via `read_page`/`find` and use `javascript_tool` `element.click()`. Do not add a test runner.

**Next 16 note (AGENTS.md):** breaking changes vs. training data; `params` is a Promise (already awaited in the invite page). Keep `"use client"` on anything using hooks/state/context. `localStorage` access must be client-only (in effects/handlers, never in module top-level or SSR render).

**Design tokens** (in `globals.css` `@theme`): `bg-navy`, `bg-primary` (#7c6cd6), `bg-muted`, `bg-card`, `border-border`, `border-divider`, `text-title`/`body`/`faint`, `shadow-e1`/`e2`, gradient `from-navy to-primary`, `bg-navy-hover`.

---

## File Structure

**Modify:**
- `lib/types.ts` — extract a `Role` type; add `joined` to onboarding state shape usage (via provider).
- `lib/data/superadmin.ts` — add `"pending"` to `Tenant["status"]` + `TENANT_STATUS`.
- `components/onboarding/OnboardingProvider.tsx` — add `joined` state + `joinAsTeammate`/`dismissWelcome` actions.
- `components/auth/AcceptInviteForm.tsx` — teammate branch calls `joinAsTeammate`.
- `app/invite/[token]/page.tsx` — delegate resolution to a client resolver.
- `components/home/HomeView.tsx` — render `TeammateWelcome` as the top slot when `joined`.
- `components/superadmin/SuperadminView.tsx` — swap the inline provision modal for `ProvisionTenantModal`; append provisioned tenants; render `"pending"` chip.
- `components/shell/Sidebar.tsx` — remove the foot superadmin backdoor.

**Create:**
- `lib/onboarding/pendingInvites.ts` — `makeInviteToken`, `savePendingInvite`, `getPendingInvite` (localStorage).
- `components/auth/InviteResolver.tsx` — client; resolves token (static + pending) → `AcceptInviteForm` or not-found.
- `components/home/TeammateWelcome.tsx` — client; role-aware dismissible banner.
- `components/superadmin/ProvisionTenantModal.tsx` — client; two-step provision → "Invite sent".

---

## Task 1: `Role` type + pending "Pending setup" tenant status + pending-invites store

**Files:**
- Modify: `lib/types.ts`
- Modify: `lib/data/superadmin.ts`
- Create: `lib/onboarding/pendingInvites.ts`

- [ ] **Step 1: Extract a `Role` type in `lib/types.ts`**

Add this type near the `Invite` type:

```ts
export type Role = "Admin" | "QA Manager" | "Auditor";
```

Then change the `Invite` type's `role` field to use it — replace:

```ts
  role: "Admin" | "QA Manager" | "Auditor";
```

with:

```ts
  role: Role;
```

- [ ] **Step 2: Add the `"pending"` status in `lib/data/superadmin.ts`**

Change the `status` union in the `Tenant` interface from:

```ts
  status: "active" | "trial" | "provisioning" | "suspended";
```

to:

```ts
  status: "active" | "trial" | "provisioning" | "suspended" | "pending";
```

And add a `pending` entry to `TENANT_STATUS`:

```ts
export const TENANT_STATUS: Record<Tenant["status"], [ChipTone, string]> = {
  active: ["green", "Active"],
  trial: ["amber", "Trial"],
  provisioning: ["blue", "Provisioning"],
  suspended: ["red", "Suspended"],
  pending: ["amber", "Pending setup"],
};
```

- [ ] **Step 3: Create `lib/onboarding/pendingInvites.ts`**

```ts
import type { Invite } from "@/lib/types";

const KEY = "claralens.pendingInvites";

function readAll(): Record<string, Invite> {
  try {
    return JSON.parse(window.localStorage.getItem(KEY) || "{}") as Record<string, Invite>;
  } catch {
    return {};
  }
}

/** Slug + short random suffix, e.g. "axis-bank-k3f9a". Client-only (uses Math.random). */
export function makeInviteToken(company: string): string {
  const slug =
    company
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "tenant";
  return `${slug}-${Math.random().toString(36).slice(2, 7)}`;
}

/** Persist a provisioned invite so /invite/[token] can resolve it. Client-only. */
export function savePendingInvite(invite: Invite): void {
  const all = readAll();
  all[invite.token] = invite;
  window.localStorage.setItem(KEY, JSON.stringify(all));
}

/** Look up a provisioned invite by token. Client-only. */
export function getPendingInvite(token: string): Invite | undefined {
  return readAll()[token];
}
```

- [ ] **Step 4: Build to verify**

Run: `npm --prefix "C:/Users/Anchit/Desktop/Claralens/claralens-next" run build`
Expected: clean build. `Invite.role` now uses `Role`; existing `INVITES` literals still satisfy it; `TENANT_STATUS` is exhaustive over the widened union.

- [ ] **Step 5: Commit**

```bash
git add lib/types.ts lib/data/superadmin.ts lib/onboarding/pendingInvites.ts
git commit -m "feat(onboarding): Role type, Pending-setup tenant status, pending-invites store"
```

---

## Task 2: Client-side invite resolution

**Files:**
- Create: `components/auth/InviteResolver.tsx`
- Modify: `app/invite/[token]/page.tsx`

- [ ] **Step 1: Create `components/auth/InviteResolver.tsx`** (moves the not-found UI out of the page and adds pending-store lookup)

```tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AcceptInviteForm } from "@/components/auth/AcceptInviteForm";
import { inviteByToken } from "@/lib/data/onboarding";
import { getPendingInvite } from "@/lib/onboarding/pendingInvites";
import type { Invite } from "@/lib/types";

export function InviteResolver({ token }: { token: string }) {
  const staticInvite = inviteByToken(token);
  const [invite, setInvite] = useState<Invite | undefined>(staticInvite);
  const [ready, setReady] = useState(Boolean(staticInvite));

  // Static invites resolve synchronously (SSR-safe). Provisioned invites live in
  // localStorage, so resolve them after mount to avoid an SSR/client mismatch.
  useEffect(() => {
    if (staticInvite) return;
    setInvite(getPendingInvite(token));
    setReady(true);
  }, [token, staticInvite]);

  if (!ready) return null;

  if (!invite) {
    return (
      <div>
        <h2 className="text-[22px] font-bold text-title">Invite not found</h2>
        <p className="mt-2 text-[13px] text-body">
          This invite link is invalid or has expired.
        </p>
        <Link
          href="/signin"
          className="mt-4 inline-block text-[13px] font-semibold text-primary hover:underline"
        >
          ← Back to sign in
        </Link>
      </div>
    );
  }

  return <AcceptInviteForm invite={invite} />;
}
```

- [ ] **Step 2: Replace `app/invite/[token]/page.tsx`** with a resolver delegate

```tsx
import { AuthLayout } from "@/components/auth/AuthLayout";
import { InviteResolver } from "@/components/auth/InviteResolver";

export default async function InvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  return (
    <AuthLayout variant="tenant">
      <InviteResolver token={token} />
    </AuthLayout>
  );
}
```

- [ ] **Step 3: Build + DOM check (no regression for static invites)**

Run: `npm --prefix "C:/Users/Anchit/Desktop/Claralens/claralens-next" run build`
Expected: clean build; `/invite/[token]` still dynamic.
Attach to `http://localhost:3000/invite/acme-admin` → `read_page`: still shows "Join Acme Collections" as Admin. Then `http://localhost:3000/invite/bogus` → "Invite not found". (Provisioned tokens are exercised in Task 4.)

- [ ] **Step 4: Commit**

```bash
git add components/auth/InviteResolver.tsx "app/invite/[token]/page.tsx"
git commit -m "feat(auth): resolve invites on the client (static + provisioned pending store)"
```

---

## Task 3: Teammate welcome (provider state + banner + wiring)

**Files:**
- Modify: `components/onboarding/OnboardingProvider.tsx`
- Modify: `components/auth/AcceptInviteForm.tsx`
- Create: `components/home/TeammateWelcome.tsx`
- Modify: `components/home/HomeView.tsx`

- [ ] **Step 1: Add `joined` state + actions to `OnboardingProvider.tsx`**

Update the `import type` line to include `Role`:

```tsx
import type { OnboardingMode, OnboardingStepId, Role } from "@/lib/types";
```

Add to the `Persisted` type (after `sampleDataLoaded`):

```ts
  joined: { workspace: string; role: Role } | null;
```

Add to `DEFAULT` (after `sampleDataLoaded: false,`):

```ts
  joined: null,
```

Add to the `OnboardingCtx` type (after `workspaceHasData: boolean;`):

```ts
  joined: { workspace: string; role: Role } | null;
```

And to the actions section of `OnboardingCtx`:

```ts
  joinAsTeammate: (workspace: string, role: Role) => void;
  dismissWelcome: () => void;
```

In the `value` object, expose the field (after `sampleDataLoaded: state.sampleDataLoaded,`):

```ts
    joined: state.joined,
```

And add the two actions (alongside the others):

```ts
    joinAsTeammate: (workspace, role) =>
      update({ ...DEFAULT, joined: { workspace, role } }),
    dismissWelcome: () => update({ ...state, joined: null }),
```

(Note: `joinAsTeammate` resets to a clean normal-mode workspace with the welcome flag set — a teammate joins an already-set-up workspace, so no first-run progress. `setFirstRun`/`reset` already clear `joined` via `DEFAULT`.)

- [ ] **Step 2: Wire the teammate branch in `components/auth/AcceptInviteForm.tsx`**

Change the destructure:

```tsx
  const { setFirstRun, joinAsTeammate } = useOnboarding();
```

Change the `join` handler body:

```tsx
  function join(e: React.FormEvent) {
    e.preventDefault();
    if (invite.firstAdmin) setFirstRun();
    else joinAsTeammate(invite.workspace, invite.role);
    router.push("/");
  }
```

- [ ] **Step 3: Create `components/home/TeammateWelcome.tsx`**

```tsx
"use client";

import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { useOnboarding } from "@/components/onboarding/OnboardingProvider";
import type { Role } from "@/lib/types";

type QuickLink = { href: string; label: string; icon: string };

const ROLE_LINKS: Record<Role, QuickLink[]> = {
  Admin: [
    { href: "/admin", label: "Set up your workspace", icon: "settings" },
    { href: "/quality", label: "Quality Setup", icon: "rule" },
  ],
  "QA Manager": [
    { href: "/insights", label: "Open Insights", icon: "insights" },
    { href: "/interactions", label: "Browse interactions", icon: "forum" },
  ],
  Auditor: [
    { href: "/review", label: "Go to your review queue", icon: "fact_check" },
    { href: "/interactions", label: "Browse interactions", icon: "forum" },
  ],
};

export function TeammateWelcome({
  workspace,
  role,
}: {
  workspace: string;
  role: Role;
}) {
  const { dismissWelcome } = useOnboarding();

  return (
    <div className="mb-4 flex items-start gap-3 rounded-2xl border border-border bg-gradient-to-br from-[#f0effb] to-white px-4 py-3.5 shadow-e1">
      <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-navy to-primary text-white">
        <Icon name="waving_hand" filled size={20} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-[14px] font-bold text-title">Welcome to {workspace} 👋</div>
        <div className="mt-0.5 text-[12.5px] text-body">
          You&apos;re set up as a <span className="font-semibold text-title">{role}</span>. Here&apos;s
          where to start:
        </div>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {ROLE_LINKS[role].map((l) => (
            <ButtonLink key={l.href} href={l.href} size="sm" variant="brand" icon={l.icon}>
              {l.label}
            </ButtonLink>
          ))}
        </div>
      </div>
      <button
        onClick={dismissWelcome}
        aria-label="Dismiss welcome"
        className="grid size-8 shrink-0 place-items-center rounded-lg text-faint hover:bg-muted"
      >
        <Icon name="close" size={18} />
      </button>
    </div>
  );
}
```

- [ ] **Step 4: Render the banner in `components/home/HomeView.tsx`**

Replace the whole file with (adds `joined` → `TeammateWelcome` as the top slot; the compact card still wins when onboarding is in progress):

```tsx
"use client";

import { PopulatedHome } from "@/components/home/PopulatedHome";
import { FirstRunHome } from "@/components/home/FirstRunHome";
import { GettingStartedCard } from "@/components/home/GettingStartedCard";
import { TeammateWelcome } from "@/components/home/TeammateWelcome";
import { useOnboarding } from "@/components/onboarding/OnboardingProvider";
import { ONBOARDING_STEPS } from "@/lib/data/onboarding";

export function HomeView() {
  const { mode, workspaceHasData, leftFirstRun, cardDismissed, completed, skipped, joined } =
    useOnboarding();

  const allResolved = ONBOARDING_STEPS.every(
    (s) => completed.has(s.id) || skipped.has(s.id),
  );
  const onboarding = mode === "firstrun" && !allResolved;
  const showFull = onboarding && !workspaceHasData && !leftFirstRun;
  const showCard = onboarding && !showFull && !cardDismissed;

  if (showFull) return <FirstRunHome />;

  const topSlot = showCard ? (
    <GettingStartedCard />
  ) : joined ? (
    <TeammateWelcome workspace={joined.workspace} role={joined.role} />
  ) : null;

  return <PopulatedHome topSlot={topSlot} />;
}
```

- [ ] **Step 5: Build + DOM check the teammate flow**

Run: `npm --prefix "C:/Users/Anchit/Desktop/Claralens/claralens-next" run build`
Expected: clean build.
Attach to `http://localhost:3000/invite/acme-auditor` (the teammate invite, `firstAdmin: false`), `read_page` to confirm "Join Acme Collections" as **Auditor**, then click "Join workspace" via `javascript_tool` `.click()`. Confirm it lands on `/` with the **populated dashboard** plus a welcome banner "Welcome to Acme Collections 👋 — You're set up as a Auditor" with "Go to your review queue" + "Browse interactions" links, and NO first-run checklist. Click the banner's "×" → banner disappears; reload `/` → still gone (persisted `joined:null`).

- [ ] **Step 6: Commit**

```bash
git add components/onboarding/OnboardingProvider.tsx components/auth/AcceptInviteForm.tsx components/home/TeammateWelcome.tsx components/home/HomeView.tsx
git commit -m "feat(home): role-aware teammate welcome banner on join"
```

---

## Task 4: Superadmin provisioning loop

**Files:**
- Create: `components/superadmin/ProvisionTenantModal.tsx`
- Modify: `components/superadmin/SuperadminView.tsx`

- [ ] **Step 1: Create `components/superadmin/ProvisionTenantModal.tsx`**

```tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Modal, Field, Select, TextInput } from "@/components/ui/Modal";
import { Icon } from "@/components/ui/Icon";
import { Hint } from "@/components/ui/blocks";
import { useToast } from "@/components/ui/Toast";
import { makeInviteToken, savePendingInvite } from "@/lib/onboarding/pendingInvites";
import type { Tenant } from "@/lib/data/superadmin";
import type { Invite } from "@/lib/types";

export function ProvisionTenantModal({
  onClose,
  onProvisioned,
}: {
  onClose: () => void;
  onProvisioned: (t: Tenant) => void;
}) {
  const router = useRouter();
  const toast = useToast();
  const [name, setName] = useState("");
  const [plan, setPlan] = useState<Tenant["plan"]>("Enterprise");
  const [adminName, setAdminName] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [sent, setSent] = useState<Invite | null>(null);

  function provision() {
    const company = name.trim() || "New Tenant";
    const slug = company.toLowerCase().replace(/[^a-z0-9]+/g, "") || "tenant";
    const token = makeInviteToken(company);
    const invite: Invite = {
      token,
      workspace: company,
      inviterName: "Platform ops",
      role: "Admin",
      email: adminEmail.trim() || `admin@${slug}.com`,
      firstAdmin: true,
    };
    savePendingInvite(invite);
    const since = new Date().toLocaleString("en-US", { month: "short", year: "numeric" });
    onProvisioned({
      name: company,
      plan,
      vol: "—",
      users: 1,
      status: "pending",
      since,
      usage: 0,
    });
    setSent(invite);
  }

  if (sent) {
    const link = `/invite/${sent.token}`;
    return (
      <Modal
        title="Invite sent"
        onClose={onClose}
        footer={
          <>
            <button
              onClick={onClose}
              className="inline-flex h-[34px] items-center rounded-lg border border-border bg-white px-3 text-xs font-bold text-navy hover:bg-muted"
            >
              Close
            </button>
            <button
              onClick={() => router.push(link)}
              className="inline-flex h-[34px] items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover"
            >
              <Icon name="open_in_new" size={16} />
              Open invite →
            </button>
          </>
        }
      >
        <div className="mb-3.5 flex items-center gap-2.5">
          <Icon name="mark_email_read" size={22} className="text-primary" />
          <p className="text-[13px] text-body">
            Emailed a setup invite to <b className="text-title">{sent.email}</b> to join{" "}
            <b className="text-title">{sent.workspace}</b> as Admin.
          </p>
        </div>
        <Field label="Invite link">
          <div className="flex gap-2">
            <TextInput
              readOnly
              value={link}
              className="read-only:bg-muted font-mono text-[12px]"
            />
            <button
              onClick={() => {
                navigator.clipboard?.writeText(window.location.origin + link);
                toast("Invite link copied", "content_copy");
              }}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-border bg-white px-3 text-xs font-bold text-navy hover:bg-muted"
            >
              <Icon name="content_copy" size={15} />
              Copy
            </button>
          </div>
        </Field>
        <Hint icon="info">
          The tenant shows as &ldquo;Pending setup&rdquo; until the admin finishes onboarding.
        </Hint>
      </Modal>
    );
  }

  return (
    <Modal
      title="Provision new tenant"
      onClose={onClose}
      footer={
        <>
          <button
            onClick={onClose}
            className="inline-flex h-[34px] items-center rounded-lg border border-border bg-white px-3 text-xs font-bold text-navy hover:bg-muted"
          >
            Cancel
          </button>
          <button
            onClick={provision}
            className="inline-flex h-[34px] items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover"
          >
            <Icon name="check" size={16} />
            Provision &amp; send invite
          </button>
        </>
      }
    >
      <Field label="Tenant name">
        <TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Axis Bank" />
      </Field>
      <Field label="Plan">
        <Select
          options={["Enterprise", "Growth", "Trial"]}
          value={plan}
          onChange={(e) => setPlan(e.target.value as Tenant["plan"])}
        />
      </Field>
      <Field label="First admin — name">
        <TextInput value={adminName} onChange={(e) => setAdminName(e.target.value)} placeholder="e.g. Priya Nair" />
      </Field>
      <Field label="First admin — email">
        <TextInput
          type="email"
          value={adminEmail}
          onChange={(e) => setAdminEmail(e.target.value)}
          placeholder="admin@company.com"
        />
      </Field>
      <Hint icon="library_books">
        Seeds the tenant with the global template + detector library, and emails the admin a setup invite.
      </Hint>
    </Modal>
  );
}
```

- [ ] **Step 2: Wire it into `components/superadmin/SuperadminView.tsx`'s `Tenants()`**

Add the import near the other imports:

```tsx
import { ProvisionTenantModal } from "@/components/superadmin/ProvisionTenantModal";
import type { Tenant } from "@/lib/data/superadmin";
```

Replace the `Tenants()` function body so it appends provisioned tenants and uses the new modal. Change the top of `Tenants()` from:

```tsx
function Tenants() {
  const toast = useToast();
  const [provision, setProvision] = useState(false);
  return (
```

to:

```tsx
function Tenants() {
  const toast = useToast();
  const [provision, setProvision] = useState(false);
  const [extra, setExtra] = useState<Tenant[]>([]);
  const tenants = [...extra, ...TENANTS];
  return (
```

In the metric cards, change the three `TENANTS`-based counts to use `tenants`, and make the third metric count onboarding tenants (provisioning + pending):

```tsx
        <MiniMetric label="Tenants" value={tenants.length} sub="provisioned" />
        <MiniMetric label="Active" value={tenants.filter((t) => t.status === "active").length} sub="live" />
        <MiniMetric label="Onboarding" value={tenants.filter((t) => t.status === "provisioning" || t.status === "pending").length} sub="in setup" />
```

In the table body, change `{TENANTS.map((t) => (` to `{tenants.map((t) => (`.

Replace the entire provision-modal block at the bottom of `Tenants()`:

```tsx
      {provision && (
        <Modal title="Provision new tenant" onClose={() => setProvision(false)}
          footer={<>
            <button onClick={() => setProvision(false)} className="inline-flex h-[34px] items-center rounded-lg border border-border bg-white px-3 text-xs font-bold text-navy hover:bg-muted">Cancel</button>
            <button onClick={() => { setProvision(false); toast("Tenant provisioning started (prototype)", "add_business"); }} className="inline-flex h-[34px] items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover"><Icon name="check" size={16} />Provision</button>
          </>}>
          <Field label="Tenant name"><TextInput placeholder="e.g. Axis Bank" /></Field>
          <Field label="Plan"><Select options={["Enterprise", "Growth", "Trial"]} /></Field>
          <Field label="Monthly quota"><Select options={["1M interactions", "500K interactions", "250K interactions"]} /></Field>
          <Hint icon="library_books">Seeds the tenant with the global template + detector library.</Hint>
        </Modal>
      )}
```

with:

```tsx
      {provision && (
        <ProvisionTenantModal
          onClose={() => setProvision(false)}
          onProvisioned={(t) => setExtra((x) => [t, ...x])}
        />
      )}
```

Note: after this edit, `Modal`, `Field`, `Select`, and `TextInput` may become unused imports in `SuperadminView.tsx` **only if** no other function uses them — `Support()` still uses `Modal`/`Field`/`Select`/`TextInput`, so leave the import line as-is. Run `npm run lint` on the file after editing; remove only genuinely-unused names it flags.

- [ ] **Step 3: Build + DOM check the provisioning loop**

Run: `npm --prefix "C:/Users/Anchit/Desktop/Claralens/claralens-next" run build`
Expected: clean build.
Attach to `http://localhost:3000/platform`, sign in (routes to `/superadmin`), open **Tenants → Provision tenant**. Fill Tenant name "Globex" + admin email "ana@globex.com" (use `form_input`/`javascript_tool` to set the controlled inputs), click **Provision & send invite**. Confirm: the modal switches to "Invite sent" showing `ana@globex.com` + a `/invite/globex-xxxxx` link + "Open invite →"; behind it the Tenants table now has a **Globex** row with a **"Pending setup"** chip. Click "Open invite →" → lands on `/invite/globex-xxxxx` showing "Join Globex" as Admin (proves the pending store resolved). Clicking "Join workspace" there → `FirstRunHome` (firstAdmin). 

- [ ] **Step 4: Commit**

```bash
git add components/superadmin/ProvisionTenantModal.tsx components/superadmin/SuperadminView.tsx
git commit -m "feat(superadmin): provision-tenant -> invite-sent loop + Pending-setup tenant"
```

---

## Task 5: Remove the sidebar-foot superadmin backdoor

**Files:**
- Modify: `components/shell/Sidebar.tsx`

- [ ] **Step 1: Delete the foot backdoor block**

Remove this entire block (the `{/* foot — superadmin marker */}` `<div>` and its contents) from the end of the `<aside>` in `components/shell/Sidebar.tsx`:

```tsx
      {/* foot — superadmin marker */}
      <div className="mt-auto border-t border-divider pt-3">
        <Link
          href="/superadmin"
          className="flex items-center gap-2.5 rounded-[10px] px-2.5 py-[9px] text-[13px] text-faint transition-colors hover:bg-sb-hover-bg hover:text-sb-hover-text"
        >
          <Icon name="admin_panel_settings" size={19} />
          Superadmin shell
        </Link>
      </div>
```

The `nav` above already has `flex-1`, so the layout stays correct without the `mt-auto` foot. `Link` is still used by the nav items above, so leave its import.

- [ ] **Step 2: Build + DOM check**

Run: `npm --prefix "C:/Users/Anchit/Desktop/Claralens/claralens-next" run build`
Expected: clean build; `npm run lint` on `Sidebar.tsx` clean (no now-unused imports — `Link` and `Icon` are both still used by the nav loop).
Attach to `http://localhost:3000/` → `read_page` on the sidebar: confirm there is **no** "Superadmin shell" link at the bottom. Superadmin is now reachable only via `/platform`. `/superadmin` still renders if navigated to directly (route unchanged) — that's fine; we only removed the in-app link.

- [ ] **Step 3: Commit**

```bash
git add components/shell/Sidebar.tsx
git commit -m "feat(shell): remove sidebar-foot superadmin backdoor (platform door only)"
```

---

## Task 6: End-to-end verification pass

**Files:** none (verification only).

- [ ] **Step 1: Final clean build**

Run: `npm --prefix "C:/Users/Anchit/Desktop/Claralens/claralens-next" run build`
Expected: no errors; all routes present.

- [ ] **Step 2: Full loop walk-through** on the dev server:
  - **Provisioning loop:** `/platform` → sign in → Tenants → Provision "Globex" + admin email → "Invite sent" → table shows Globex "Pending setup" → "Open invite →" → `/invite/globex-xxxxx` "Join Globex" (Admin) → Join → `FirstRunHome`.
  - **Teammate welcome:** `/invite/acme-auditor` → Join → populated Home + "Welcome to Acme Collections" banner (Auditor links) → dismiss → gone after reload.
  - **Backdoor gone:** `/` sidebar has no "Superadmin shell" link; `/platform` still reaches the superadmin shell.
  - **No regressions:** `/signin` personas (returning/new-admin/invite) still behave; `/interactions`, `/admin` unaffected; normal-mode Home unchanged.

- [ ] **Step 3: Commit (only if verification required tweaks)**

```bash
git add -A
git commit -m "chore(onboarding): phase-3 verification pass" || echo "nothing to commit"
```

---

## Phase 3 done — deferred to Phase 4

- Deeper empty states on `PopulatedHome` when `!workspaceHasData` (the dismissed-but-no-data path still shows the dummy dashboard).
- `/` → `/signin` redirect for a true "front door" (currently `/` loads Home directly; auth is reachable but not enforced).
- A Profile "Demo → reset onboarding" control calling `reset()` (and optionally clearing the pending-invites store) for easy re-demoing.
- Responsive/copy polish; a dedicated teammate demo shortcut on `/signin` (today the teammate path is reached via `/invite/acme-auditor` or the provisioning loop).

Note: provisioned tenants (and pending invites) live in client state/localStorage and reset on a hard state clear — appropriate for a dummy-data prototype; no backend persistence is in scope.
