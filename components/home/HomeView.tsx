"use client";

import { PopulatedHome } from "@/components/home/PopulatedHome";
import { FirstRunHome } from "@/components/home/FirstRunHome";
import { GettingStartedCard } from "@/components/home/GettingStartedCard";
import { useOnboarding } from "@/components/onboarding/OnboardingProvider";
import { ONBOARDING_STEPS } from "@/lib/data/onboarding";

export function HomeView() {
  const { mode, workspaceHasData, dismissed, completed, skipped } = useOnboarding();

  const allResolved = ONBOARDING_STEPS.every(
    (s) => completed.has(s.id) || skipped.has(s.id),
  );
  const onboarding = mode === "firstrun" && !allResolved;
  const showFull = onboarding && !workspaceHasData && !dismissed;

  if (showFull) return <FirstRunHome />;

  // Populated dashboard; while onboarding is still in progress (data exists or the
  // user chose "Explore on my own"), pin a compact progress card at the top.
  return <PopulatedHome topSlot={onboarding ? <GettingStartedCard /> : null} />;
}
