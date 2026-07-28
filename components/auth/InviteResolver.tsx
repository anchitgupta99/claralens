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
    // Pending invites live in localStorage, so they can only be resolved after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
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
