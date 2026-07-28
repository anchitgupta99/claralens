"use client";

import { PopulatedHome } from "@/components/home/PopulatedHome";
import { FirstRunHome } from "@/components/home/FirstRunHome";
import { GettingStartedCard } from "@/components/home/GettingStartedCard";
import { useOnboarding } from "@/components/onboarding/OnboardingProvider";
import { ONBOARDING_STEPS } from "@/lib/data/onboarding";

export function HomeView() {
  const { mode, workspaceHasData, leftFirstRun, cardDismissed, completed, skipped } =
    useOnboarding();

  const allResolved = ONBOARDING_STEPS.every(
    (s) => completed.has(s.id) || skipped.has(s.id),
  );
  const onboarding = mode === "firstrun" && !allResolved;
  const showFull = onboarding && !workspaceHasData && !leftFirstRun;
  const showCard = onboarding && !showFull && !cardDismissed;

  if (showFull) return <FirstRunHome />;
  return <PopulatedHome topSlot={showCard ? <GettingStartedCard /> : null} />;
}
