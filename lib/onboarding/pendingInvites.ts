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
