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
