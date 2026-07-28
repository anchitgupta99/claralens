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
