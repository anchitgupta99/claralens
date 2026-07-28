"use client";

import { useRouter } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { Button } from "@/components/ui/Button";
import { Field, TextInput } from "@/components/ui/Modal";
import { useOnboarding } from "@/components/onboarding/OnboardingProvider";
import type { Invite } from "@/lib/types";

export function AcceptInviteForm({ invite }: { invite: Invite }) {
  const router = useRouter();
  const { setFirstRun, joinAsTeammate } = useOnboarding();

  function join(e: React.FormEvent) {
    e.preventDefault();
    if (invite.firstAdmin) setFirstRun();
    else joinAsTeammate(invite.workspace, invite.role);
    router.push("/");
  }

  return (
    <div>
      <div className="mb-5 flex items-center gap-2.5">
        <Icon name="mark_email_read" size={22} className="text-primary" />
        <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-faint">
          You&apos;re invited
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
          <TextInput
            type="email"
            defaultValue={invite.email}
            readOnly
            className="read-only:bg-muted read-only:text-faint"
          />
        </Field>
        <Field label="Create password">
          <TextInput type="password" placeholder="••••••••" defaultValue="demo" />
        </Field>
        <Button type="submit" variant="brand" className="mt-1 w-full justify-center">
          Join workspace
        </Button>
      </form>
    </div>
  );
}
