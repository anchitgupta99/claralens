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
