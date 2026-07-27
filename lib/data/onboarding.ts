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
