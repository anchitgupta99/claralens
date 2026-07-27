# Onboarding & Auth — Phase 1 (Auth + routing) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the invite-only auth front door (tenant sign-in with demo personas, platform sign-in, accept-invite, forgot/reset) plus a minimal onboarding-state provider, without yet changing Home.

**Architecture:** Auth routes are standalone (no app shell), gated by the existing `AppFrame` pathname check — the same isolation `/docs` uses. A split-screen `AuthLayout` is shared by all auth screens; the platform door swaps the brand panel to the navy platform treatment. A minimal client `OnboardingProvider` (context + `localStorage`) holds `mode` (`normal` | `firstrun`); demo personas and the first-admin invite call its setter and route with `next/navigation`'s `useRouter`. Phase 2 extends the provider with per-step progress and makes `firstrun` actually change Home — this phase only plumbs it.

**Tech Stack:** Next.js 16.2 (App Router, Turbopack), React 19, Tailwind v4 (`@theme` tokens in `globals.css`), existing UI primitives (`Button`/`ButtonLink`, `Card`, `Modal`'s `Field`/`TextInput`/`Select`, `Icon`).

**Verification note:** This project has **no unit-test framework** (scripts are only `dev`/`build`/`lint`), and every prior phase was verified with `npm run build` + DOM/preview checks. This plan follows that: each task ends by building clean and verifying the rendered DOM, then committing. Do **not** add a test runner.

**Next 16 note (from AGENTS.md):** breaking changes vs. training data — `params` is a `Promise` (await it in the `/invite/[token]` page). Avoid `useSearchParams` (needs a Suspense boundary); personas set state via the provider setter + `router.push`, not query flags.

**Design tokens available** (already in `globals.css` `@theme`): `bg-navy`, `bg-primary` (purple), `text-navy`, `text-primary`, `bg-shell`, `bg-wash`, `bg-card`, `bg-muted`, `border-border`, `border-divider`, `text-title`, `text-body`, `text-faint`, `text-fg`, `text-placeholder`, `shadow-e1`, `shadow-e2`, `shadow-pop`, gradient `from-navy to-primary`.

---

## File Structure

**Create:**
- `lib/data/onboarding.ts` — `DEMO_PERSONAS`, `INVITES` (canned tokens), lookup helper.
- `components/onboarding/OnboardingProvider.tsx` — client context: `mode`, `setFirstRun()`, `reset()`, `localStorage` persistence + `useOnboarding()` hook.
- `components/auth/AuthLayout.tsx` — shared split-screen shell (`variant: "tenant" | "platform"`).
- `components/auth/SignInForm.tsx` — client: tenant sign-in card + demo persona row.
- `components/auth/PlatformSignInForm.tsx` — client: platform sign-in card.
- `components/auth/AcceptInviteForm.tsx` — client: set name + password, join.
- `components/auth/ForgotForm.tsx` — client: request reset + success state.
- `components/auth/ResetForm.tsx` — client: set new password.
- `app/signin/page.tsx`, `app/platform/page.tsx`, `app/invite/[token]/page.tsx`, `app/forgot/page.tsx`, `app/reset/page.tsx` — route entries.

**Modify:**
- `lib/types.ts` — add `OnboardingMode`, `DemoPersona`, `Invite`.
- `components/shell/AppFrame.tsx` — add auth routes to the bare (no-shell) set.
- `app/layout.tsx` — wrap children in `OnboardingProvider`.

---

## Task 1: Onboarding types + data

**Files:**
- Modify: `lib/types.ts`
- Create: `lib/data/onboarding.ts`

- [ ] **Step 1: Add types to `lib/types.ts`** (append at end of file)

```ts
export type OnboardingMode = "normal" | "firstrun";

export type DemoPersona = {
  id: "returning-admin" | "new-admin" | "invite";
  label: string;
  desc: string;
  icon: string;
};

export type Invite = {
  token: string;
  workspace: string;
  inviterName: string;
  role: "Admin" | "QA Manager" | "Auditor";
  email: string;
  /** first admin of a fresh tenant → onboarding checklist; teammate → populated Home */
  firstAdmin: boolean;
};
```

- [ ] **Step 2: Create `lib/data/onboarding.ts`**

```ts
import type { DemoPersona, Invite } from "@/lib/types";

export const DEMO_PERSONAS: DemoPersona[] = [
  {
    id: "returning-admin",
    label: "Returning admin",
    desc: "Jump into a set-up workspace",
    icon: "login",
  },
  {
    id: "new-admin",
    label: "New admin (first run)",
    desc: "Start from an empty workspace",
    icon: "rocket_launch",
  },
  {
    id: "invite",
    label: "Accept an invite",
    desc: "Join as an invited teammate",
    icon: "mail",
  },
];

export const INVITES: Invite[] = [
  {
    token: "acme-admin",
    workspace: "Acme Collections",
    inviterName: "Priya Nair",
    role: "Admin",
    email: "admin@acmecollections.com",
    firstAdmin: true,
  },
  {
    token: "acme-auditor",
    workspace: "Acme Collections",
    inviterName: "Priya Nair",
    role: "Auditor",
    email: "auditor@acmecollections.com",
    firstAdmin: false,
  },
];

/** Token used by the sign-in "Accept an invite" demo shortcut. */
export const DEMO_INVITE_TOKEN = "acme-admin";

export function inviteByToken(token: string): Invite | undefined {
  return INVITES.find((i) => i.token === token);
}
```

- [ ] **Step 3: Build to verify types compile**

Run: `npm --prefix "C:/Users/Anchit/Desktop/Claralens/claralens-next" run build`
Expected: build completes with no TypeScript errors. (No new routes yet, so route count is unchanged.)

- [ ] **Step 4: Commit**

```bash
git add lib/types.ts lib/data/onboarding.ts
git commit -m "feat(onboarding): add onboarding types + demo persona/invite data"
```

---

## Task 2: OnboardingProvider + wire into layout

**Files:**
- Create: `components/onboarding/OnboardingProvider.tsx`
- Modify: `app/layout.tsx`

- [ ] **Step 1: Create `components/onboarding/OnboardingProvider.tsx`**

```tsx
"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { OnboardingMode } from "@/lib/types";

const STORAGE_KEY = "claralens.onboarding.mode";

type OnboardingCtx = {
  mode: OnboardingMode;
  setFirstRun: () => void;
  reset: () => void;
};

const Ctx = createContext<OnboardingCtx | null>(null);

export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<OnboardingMode>("normal");

  // Hydrate from localStorage after mount (avoids SSR/client mismatch).
  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "firstrun") setMode("firstrun");
  }, []);

  function persist(next: OnboardingMode) {
    setMode(next);
    window.localStorage.setItem(STORAGE_KEY, next);
  }

  const value: OnboardingCtx = {
    mode,
    setFirstRun: () => persist("firstrun"),
    reset: () => persist("normal"),
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useOnboarding(): OnboardingCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useOnboarding must be used within OnboardingProvider");
  return ctx;
}
```

- [ ] **Step 2: Wrap children in `app/layout.tsx`**

Modify the imports and body. Add the import near the other provider import:

```tsx
import { OnboardingProvider } from "@/components/onboarding/OnboardingProvider";
```

Change the body so `OnboardingProvider` wraps `AppFrame` (inside `ToastProvider`):

```tsx
      <body>
        <ToastProvider>
          <OnboardingProvider>
            <AppFrame>{children}</AppFrame>
          </OnboardingProvider>
        </ToastProvider>
      </body>
```

- [ ] **Step 3: Build to verify**

Run: `npm --prefix "C:/Users/Anchit/Desktop/Claralens/claralens-next" run build`
Expected: build completes, no errors. Existing routes still render (provider defaults to `normal`, changing nothing yet).

- [ ] **Step 4: Commit**

```bash
git add components/onboarding/OnboardingProvider.tsx app/layout.tsx
git commit -m "feat(onboarding): add OnboardingProvider (mode + localStorage) to layout"
```

---

## Task 3: Standalone routing for auth (AppFrame)

**Files:**
- Modify: `components/shell/AppFrame.tsx`

- [ ] **Step 1: Extend the bare-route check**

Replace the `bare` line in `AppFrame` with one that also matches the auth routes:

```tsx
  const pathname = usePathname();
  const AUTH_PREFIXES = ["/signin", "/platform", "/invite", "/forgot", "/reset"];
  const bare =
    pathname === "/docs" ||
    pathname.startsWith("/docs/") ||
    AUTH_PREFIXES.some((p) => pathname === p || pathname.startsWith(p + "/"));

  if (bare) return <>{children}</>;
```

- [ ] **Step 2: Build to verify**

Run: `npm --prefix "C:/Users/Anchit/Desktop/Claralens/claralens-next" run build`
Expected: build completes. (Auth routes don't exist yet; this just pre-authorizes them to render shell-less.)

- [ ] **Step 3: Commit**

```bash
git add components/shell/AppFrame.tsx
git commit -m "feat(auth): render auth routes without the app shell"
```

---

## Task 4: Purple `accent` Button variant + shared AuthLayout (split-screen)

**Files:**
- Modify: `components/ui/Button.tsx`
- Create: `components/auth/AuthLayout.tsx`

- [ ] **Step 1: Add an `accent` (purple) variant to `components/ui/Button.tsx`**

The existing `primary` variant is navy and `ghost` is white; there is no purple button. Rather than override `bg-navy` with a `className` (Tailwind resolves same-specificity utilities by stylesheet order, so the override is unreliable), add a real variant. Change the `Variant` type and `variants` map:

```tsx
type Variant = "primary" | "ghost" | "accent";
```

```tsx
const variants: Record<Variant, string> = {
  primary: "bg-navy text-white shadow-e1 hover:bg-navy-hover",
  ghost: "border border-border bg-white text-navy hover:bg-muted",
  accent: "bg-primary text-white shadow-e1 hover:bg-primary-hover",
};
```

Note: if `primary-hover` / `navy-hover` is not a defined token, use `hover:opacity-90` instead for the accent (check `globals.css` `@theme` — `navy-hover` is already referenced by `primary`, so a `primary-hover` may not exist; `hover:opacity-90` is a safe fallback). Confirm by grepping `globals.css` for `primary-hover` before choosing.

- [ ] **Step 2: Create `components/auth/AuthLayout.tsx`**

```tsx
import { Icon } from "@/components/ui/Icon";

type Variant = "tenant" | "platform";

export function AuthLayout({
  variant = "tenant",
  children,
}: {
  variant?: Variant;
  children: React.ReactNode;
}) {
  const platform = variant === "platform";
  return (
    <div className="flex min-h-screen bg-shell">
      {/* brand panel */}
      <div
        className={
          platform
            ? "relative hidden w-[46%] flex-col justify-between overflow-hidden bg-navy p-12 text-white lg:flex"
            : "relative hidden w-[46%] flex-col justify-between overflow-hidden bg-gradient-to-br from-[#f0effb] to-[#e6e3fb] p-12 lg:flex"
        }
      >
        <div className="flex items-center gap-2.5">
          <div className="grid size-[38px] place-items-center rounded-[11px] bg-gradient-to-br from-navy to-primary text-white shadow-e2">
            <Icon name="graphic_eq" filled size={22} />
          </div>
          <div
            className={
              platform
                ? "text-[18px] font-bold tracking-[-0.3px] text-white"
                : "text-[18px] font-bold tracking-[-0.3px] text-navy"
            }
          >
            Claralens
            <small
              className={
                platform
                  ? "block text-[10px] font-normal uppercase tracking-[0.5px] text-white/60"
                  : "block text-[10px] font-normal uppercase tracking-[0.5px] text-faint"
              }
            >
              {platform ? "Operator Console" : "Quality Intelligence"}
            </small>
          </div>
        </div>

        <div className="max-w-[22rem]">
          <h1
            className={
              platform
                ? "text-[28px] font-bold leading-tight tracking-[-0.5px] text-white"
                : "text-[28px] font-bold leading-tight tracking-[-0.5px] text-navy"
            }
          >
            {platform
              ? "Platform operations for Claralens."
              : "Quality intelligence for every conversation."}
          </h1>
          <p className={platform ? "mt-3 text-sm text-white/70" : "mt-3 text-sm text-body"}>
            {platform
              ? "Provision tenants, monitor platform health, and support customers."
              : "AI evaluation of voice and text customer interactions — every call, scored."}
          </p>
        </div>

        <div className={platform ? "text-xs text-white/40" : "text-xs text-faint"}>
          © 2026 Claritel · Claralens
        </div>
      </div>

      {/* form column */}
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-[380px]">{children}</div>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Build to verify (no route uses it yet)**

Run: `npm --prefix "C:/Users/Anchit/Desktop/Claralens/claralens-next" run build`
Expected: build completes, no errors.

- [ ] **Step 4: Commit**

```bash
git add components/ui/Button.tsx components/auth/AuthLayout.tsx
git commit -m "feat(auth): add purple accent Button variant + shared split-screen AuthLayout"
```

---

## Task 5: Tenant sign-in (`/signin`) + demo personas

**Files:**
- Create: `components/auth/SignInForm.tsx`
- Create: `app/signin/page.tsx`

- [ ] **Step 1: Create `components/auth/SignInForm.tsx`**

```tsx
"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { Button } from "@/components/ui/Button";
import { Field, TextInput } from "@/components/ui/Modal";
import { useOnboarding } from "@/components/onboarding/OnboardingProvider";
import { DEMO_PERSONAS, DEMO_INVITE_TOKEN } from "@/lib/data/onboarding";

export function SignInForm() {
  const router = useRouter();
  const { setFirstRun, reset } = useOnboarding();

  function signIn(e: React.FormEvent) {
    e.preventDefault();
    reset(); // normal mode
    router.push("/");
  }

  function persona(id: string) {
    if (id === "returning-admin") {
      reset();
      router.push("/");
    } else if (id === "new-admin") {
      setFirstRun();
      router.push("/");
    } else {
      router.push(`/invite/${DEMO_INVITE_TOKEN}`);
    }
  }

  return (
    <div>
      <h2 className="text-[22px] font-bold tracking-[-0.3px] text-title">Sign in</h2>
      <p className="mt-1 text-[13px] text-body">Welcome back to Claralens.</p>

      <form onSubmit={signIn} className="mt-6">
        <Field label="Work email">
          <TextInput type="email" placeholder="you@company.com" defaultValue="priya@acmecollections.com" />
        </Field>
        <Field label="Password">
          <TextInput type="password" placeholder="••••••••" defaultValue="demo" />
        </Field>
        <div className="mb-4 text-right">
          <Link href="/forgot" className="text-[12px] font-semibold text-primary hover:underline">
            Forgot password?
          </Link>
        </div>
        <Button type="submit" variant="accent" className="w-full justify-center">
          Sign in
        </Button>
      </form>

      <div className="mt-5 border-t border-divider pt-4">
        <div className="mb-2 text-[10px] font-bold uppercase tracking-[0.08em] text-faint">
          Demo shortcuts
        </div>
        <div className="flex flex-col gap-2">
          {DEMO_PERSONAS.map((p) => (
            <button
              key={p.id}
              onClick={() => persona(p.id)}
              className="flex items-center gap-3 rounded-[10px] border border-border bg-white px-3 py-2.5 text-left hover:bg-muted"
            >
              <Icon name={p.icon} size={18} className="text-primary" />
              <span className="min-w-0">
                <span className="block text-[13px] font-semibold text-title">{p.label}</span>
                <span className="block text-[11.5px] text-body">{p.desc}</span>
              </span>
              <Icon name="chevron_right" size={16} className="ml-auto text-placeholder" />
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 text-center text-[12px] text-body">
        Platform operator?{" "}
        <Link href="/platform" className="font-semibold text-primary hover:underline">
          Sign in here →
        </Link>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Create `app/signin/page.tsx`**

```tsx
import { AuthLayout } from "@/components/auth/AuthLayout";
import { SignInForm } from "@/components/auth/SignInForm";

export default function SignInPage() {
  return (
    <AuthLayout variant="tenant">
      <SignInForm />
    </AuthLayout>
  );
}
```

- [ ] **Step 3: Build to verify the route compiles**

Run: `npm --prefix "C:/Users/Anchit/Desktop/Claralens/claralens-next" run build`
Expected: build output lists a new `/signin` route; no errors.

- [ ] **Step 4: DOM-verify in the preview**

Attach to the user-run dev server (it runs on :3000; do not start a new one):
`preview_start { url: "http://localhost:3000/signin" }`
Then `read_page`. Confirm: heading "Sign in", email + password fields, a "Demo shortcuts" group with 3 buttons (Returning admin / New admin (first run) / Accept an invite), and a "Platform operator?" link. No sidebar/header present (shell isolation working).

- [ ] **Step 5: Commit**

```bash
git add components/auth/SignInForm.tsx app/signin/page.tsx
git commit -m "feat(auth): add tenant /signin with demo personas"
```

---

## Task 6: Platform sign-in (`/platform`)

**Files:**
- Create: `components/auth/PlatformSignInForm.tsx`
- Create: `app/platform/page.tsx`

- [ ] **Step 1: Create `components/auth/PlatformSignInForm.tsx`**

```tsx
"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Field, TextInput } from "@/components/ui/Modal";

export function PlatformSignInForm() {
  const router = useRouter();

  function signIn(e: React.FormEvent) {
    e.preventDefault();
    router.push("/superadmin");
  }

  return (
    <div>
      <h2 className="text-[22px] font-bold tracking-[-0.3px] text-title">Platform sign in</h2>
      <p className="mt-1 text-[13px] text-body">Claralens operator console.</p>

      <form onSubmit={signIn} className="mt-6">
        <Field label="Operator email">
          <TextInput type="email" placeholder="you@claritel.ai" defaultValue="ops@claritel.ai" />
        </Field>
        <Field label="Password">
          <TextInput type="password" placeholder="••••••••" defaultValue="demo" />
        </Field>
        <Button type="submit" variant="primary" className="mt-1 w-full justify-center">
          Sign in to platform
        </Button>
      </form>

      <div className="mt-5 text-center text-[12px] text-body">
        <Link href="/signin" className="font-semibold text-primary hover:underline">
          ← Back to tenant sign-in
        </Link>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Create `app/platform/page.tsx`**

```tsx
import { AuthLayout } from "@/components/auth/AuthLayout";
import { PlatformSignInForm } from "@/components/auth/PlatformSignInForm";

export default function PlatformPage() {
  return (
    <AuthLayout variant="platform">
      <PlatformSignInForm />
    </AuthLayout>
  );
}
```

- [ ] **Step 3: Build to verify**

Run: `npm --prefix "C:/Users/Anchit/Desktop/Claralens/claralens-next" run build`
Expected: new `/platform` route listed; no errors.

- [ ] **Step 4: DOM-verify**

`preview_start { url: "http://localhost:3000/platform" }` then `read_page`. Confirm: "Platform sign in" heading, navy brand panel with "Operator Console", "Sign in to platform" button, "← Back to tenant sign-in" link.

- [ ] **Step 5: Commit**

```bash
git add components/auth/PlatformSignInForm.tsx app/platform/page.tsx
git commit -m "feat(auth): add platform /platform sign-in (navy operator console)"
```

---

## Task 7: Accept invite (`/invite/[token]`)

**Files:**
- Create: `components/auth/AcceptInviteForm.tsx`
- Create: `app/invite/[token]/page.tsx`

- [ ] **Step 1: Create `components/auth/AcceptInviteForm.tsx`**

```tsx
"use client";

import { useRouter } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { Button } from "@/components/ui/Button";
import { Field, TextInput } from "@/components/ui/Modal";
import { useOnboarding } from "@/components/onboarding/OnboardingProvider";
import type { Invite } from "@/lib/types";

export function AcceptInviteForm({ invite }: { invite: Invite }) {
  const router = useRouter();
  const { setFirstRun, reset } = useOnboarding();

  function join(e: React.FormEvent) {
    e.preventDefault();
    if (invite.firstAdmin) setFirstRun();
    else reset();
    router.push("/");
  }

  return (
    <div>
      <div className="mb-5 flex items-center gap-2.5">
        <Icon name="mark_email_read" size={22} className="text-primary" />
        <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-faint">
          You're invited
        </span>
      </div>

      <h2 className="text-[22px] font-bold leading-snug tracking-[-0.3px] text-title">
        Join {invite.workspace}
      </h2>
      <p className="mt-2 text-[13px] text-body">
        {invite.inviterName} invited you as a{" "}
        <span className="font-semibold text-title">{invite.role}</span>. Set up your account to
        continue.
      </p>

      <form onSubmit={join} className="mt-6">
        <Field label="Full name">
          <TextInput placeholder="Your name" />
        </Field>
        <Field label="Email">
          <TextInput type="email" defaultValue={invite.email} readOnly className="bg-muted text-faint" />
        </Field>
        <Field label="Create password">
          <TextInput type="password" placeholder="••••••••" defaultValue="demo" />
        </Field>
        <Button type="submit" variant="accent" className="mt-1 w-full justify-center">
          Join workspace
        </Button>
      </form>
    </div>
  );
}
```

- [ ] **Step 2: Create `app/invite/[token]/page.tsx`** (note: `params` is a Promise in Next 16)

```tsx
import Link from "next/link";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AcceptInviteForm } from "@/components/auth/AcceptInviteForm";
import { inviteByToken } from "@/lib/data/onboarding";

export default async function InvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const invite = inviteByToken(token);

  return (
    <AuthLayout variant="tenant">
      {invite ? (
        <AcceptInviteForm invite={invite} />
      ) : (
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
      )}
    </AuthLayout>
  );
}
```

- [ ] **Step 3: Build to verify**

Run: `npm --prefix "C:/Users/Anchit/Desktop/Claralens/claralens-next" run build`
Expected: `/invite/[token]` route listed; no errors.

- [ ] **Step 4: DOM-verify both states**

- `preview_start { url: "http://localhost:3000/invite/acme-admin" }` → `read_page`: "Join Acme Collections", "Priya Nair invited you as a **Admin**", name/email/password fields, "Join workspace" button. Email field shows `admin@acmecollections.com` and is read-only.
- Navigate to `http://localhost:3000/invite/bogus` → confirm "Invite not found" + back link.

- [ ] **Step 5: Commit**

```bash
git add components/auth/AcceptInviteForm.tsx "app/invite/[token]/page.tsx"
git commit -m "feat(auth): add accept-invite screen with token lookup + firstrun routing"
```

---

## Task 8: Forgot + Reset (`/forgot`, `/reset`)

**Files:**
- Create: `components/auth/ForgotForm.tsx`, `components/auth/ResetForm.tsx`
- Create: `app/forgot/page.tsx`, `app/reset/page.tsx`

- [ ] **Step 1: Create `components/auth/ForgotForm.tsx`**

```tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { Button } from "@/components/ui/Button";
import { Field, TextInput } from "@/components/ui/Modal";

export function ForgotForm() {
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <div className="text-center">
        <div className="mx-auto grid size-12 place-items-center rounded-full bg-muted">
          <Icon name="mark_email_read" size={26} className="text-primary" />
        </div>
        <h2 className="mt-4 text-[20px] font-bold text-title">Check your email</h2>
        <p className="mt-2 text-[13px] text-body">
          If an account exists, we've sent a reset link.
        </p>
        <Link
          href="/signin"
          className="mt-5 inline-block text-[13px] font-semibold text-primary hover:underline"
        >
          ← Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-[22px] font-bold tracking-[-0.3px] text-title">Reset password</h2>
      <p className="mt-1 text-[13px] text-body">
        Enter your email and we'll send a reset link.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSent(true);
        }}
        className="mt-6"
      >
        <Field label="Work email">
          <TextInput type="email" placeholder="you@company.com" />
        </Field>
        <Button type="submit" variant="accent" className="mt-1 w-full justify-center">
          Send reset link
        </Button>
      </form>
      <div className="mt-5 text-center text-[12px] text-body">
        <Link href="/signin" className="font-semibold text-primary hover:underline">
          ← Back to sign in
        </Link>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Create `components/auth/ResetForm.tsx`**

```tsx
"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Field, TextInput } from "@/components/ui/Modal";

export function ResetForm() {
  const router = useRouter();
  return (
    <div>
      <h2 className="text-[22px] font-bold tracking-[-0.3px] text-title">Set a new password</h2>
      <p className="mt-1 text-[13px] text-body">Choose a strong password you'll remember.</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          router.push("/signin");
        }}
        className="mt-6"
      >
        <Field label="New password">
          <TextInput type="password" placeholder="••••••••" />
        </Field>
        <Field label="Confirm password">
          <TextInput type="password" placeholder="••••••••" />
        </Field>
        <p className="mb-4 text-[11.5px] text-faint">
          Use at least 8 characters, with a number and a symbol.
        </p>
        <Button type="submit" variant="accent" className="w-full justify-center">
          Set password
        </Button>
      </form>
    </div>
  );
}
```

- [ ] **Step 3: Create `app/forgot/page.tsx` and `app/reset/page.tsx`**

`app/forgot/page.tsx`:

```tsx
import { AuthLayout } from "@/components/auth/AuthLayout";
import { ForgotForm } from "@/components/auth/ForgotForm";

export default function ForgotPage() {
  return (
    <AuthLayout variant="tenant">
      <ForgotForm />
    </AuthLayout>
  );
}
```

`app/reset/page.tsx`:

```tsx
import { AuthLayout } from "@/components/auth/AuthLayout";
import { ResetForm } from "@/components/auth/ResetForm";

export default function ResetPage() {
  return (
    <AuthLayout variant="tenant">
      <ResetForm />
    </AuthLayout>
  );
}
```

- [ ] **Step 4: Build to verify**

Run: `npm --prefix "C:/Users/Anchit/Desktop/Claralens/claralens-next" run build`
Expected: `/forgot` and `/reset` routes listed; no errors.

- [ ] **Step 5: DOM-verify**

- `http://localhost:3000/forgot` → `read_page`: "Reset password", email field, "Send reset link". Use `computer` to click the button and confirm the "Check your email" success state renders.
- `http://localhost:3000/reset` → `read_page`: "Set a new password", two password fields, "Set password".

- [ ] **Step 6: Commit**

```bash
git add components/auth/ForgotForm.tsx components/auth/ResetForm.tsx app/forgot/page.tsx app/reset/page.tsx
git commit -m "feat(auth): add forgot-password + reset-password screens"
```

---

## Task 9: End-to-end persona flow verification

**Files:** none (verification only).

- [ ] **Step 1: Final clean build**

Run: `npm --prefix "C:/Users/Anchit/Desktop/Claralens/claralens-next" run build`
Expected: no errors; route list includes `/signin`, `/platform`, `/invite/[token]`, `/forgot`, `/reset`.

- [ ] **Step 2: Verify persona routing via the preview**

At `http://localhost:3000/signin`:
- Click **Returning admin** → lands on `/` (Home), which still renders the populated dashboard (Phase 2 will change this for firstrun). `localStorage["claralens.onboarding.mode"]` is `"normal"`.
- Back to `/signin`, click **New admin (first run)** → lands on `/`; confirm `localStorage["claralens.onboarding.mode"]` is now `"firstrun"` (via `javascript_tool`: `window.localStorage.getItem("claralens.onboarding.mode")`). Home still looks normal for now — that's expected; Phase 2 consumes this flag.
- Back to `/signin`, click **Accept an invite** → lands on `/invite/acme-admin` showing the Acme Collections invite.

- [ ] **Step 3: Confirm no shell leakage**

`read_page` on `/signin` and `/platform`: confirm neither renders the app Sidebar (no "Superadmin shell" foot link, no nav groups) — auth screens are fully standalone.

- [ ] **Step 4: Commit (if any verification tweaks were needed)**

```bash
git add -A
git commit -m "chore(auth): phase-1 verification pass" || echo "nothing to commit"
```

---

## Phase 1 done — what's deferred to later phases

- **Phase 2:** `OnboardingProvider` gains per-step progress (`completed`/`skipped`/`dismissed`/`sampleDataLoaded`); Home consumes `mode === "firstrun"` to show the empty-Home welcome + 5-step checklist + empty states + graduation.
- **Phase 3:** teammate welcome banner on Home; superadmin "Provision tenant → invite sent" loop; **remove the sidebar-foot backdoor** in `components/shell/Sidebar.tsx`; `Tenant` gains `"Pending setup"` status.
- **Phase 4:** polish, responsive, copy, the Profile "Demo → reset onboarding" control.

Sign-in is **not yet wired as the app's default entry** (`/` still loads Home directly). Redirecting unauthenticated `/` → `/signin` is intentionally deferred so Phase 1 stays non-disruptive; revisit in Phase 3/4.
