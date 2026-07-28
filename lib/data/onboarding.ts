import type { DemoPersona, Invite, OnboardingStep, OnboardingStepId } from "@/lib/types";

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

export function onboardingProgress(completed: Set<OnboardingStepId>) {
  const done = ONBOARDING_STEPS.filter((s) => completed.has(s.id)).length;
  const total = ONBOARDING_STEPS.length;
  return { done, total, pct: Math.round((done / total) * 100) };
}
