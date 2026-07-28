"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { OnboardingMode, OnboardingStepId, Role } from "@/lib/types";

const STORAGE_KEY = "claralens.onboarding";

type Persisted = {
  mode: OnboardingMode;
  completed: OnboardingStepId[];
  skipped: OnboardingStepId[];
  leftFirstRun: boolean;
  cardDismissed: boolean;
  sampleDataLoaded: boolean;
  joined: { workspace: string; role: Role } | null;
};

const DEFAULT: Persisted = {
  mode: "normal",
  completed: [],
  skipped: [],
  leftFirstRun: false,
  cardDismissed: false,
  sampleDataLoaded: false,
  joined: null,
};

type OnboardingCtx = {
  mode: OnboardingMode;
  completed: Set<OnboardingStepId>;
  skipped: Set<OnboardingStepId>;
  leftFirstRun: boolean;
  cardDismissed: boolean;
  sampleDataLoaded: boolean;
  /** true once there is data to show (sample data loaded, or an assignment created) */
  workspaceHasData: boolean;
  joined: { workspace: string; role: Role } | null;
  setFirstRun: () => void;
  reset: () => void;
  completeStep: (id: OnboardingStepId) => void;
  skipStep: (id: OnboardingStepId) => void;
  loadSampleData: () => void;
  leaveFirstRun: () => void;
  dismissCard: () => void;
  joinAsTeammate: (workspace: string, role: Role) => void;
  dismissWelcome: () => void;
};

const Ctx = createContext<OnboardingCtx | null>(null);

export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<Persisted>(DEFAULT);

  // Hydrate from localStorage after mount (avoids SSR/client hydration mismatch).
  useEffect(() => {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as Partial<Persisted>;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setState({
        ...DEFAULT,
        ...parsed,
        completed: parsed.completed ?? [],
        skipped: parsed.skipped ?? [],
      });
    } catch {
      /* ignore malformed storage */
    }
  }, []);

  function update(next: Persisted) {
    setState(next);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }

  const value: OnboardingCtx = {
    mode: state.mode,
    completed: new Set(state.completed),
    skipped: new Set(state.skipped),
    leftFirstRun: state.leftFirstRun,
    cardDismissed: state.cardDismissed,
    sampleDataLoaded: state.sampleDataLoaded,
    workspaceHasData:
      state.sampleDataLoaded || state.completed.includes("assignment"),
    joined: state.joined,
    setFirstRun: () => update({ ...DEFAULT, mode: "firstrun" }),
    reset: () => update(DEFAULT),
    completeStep: (id) =>
      update({
        ...state,
        completed: Array.from(new Set([...state.completed, id])),
        skipped: state.skipped.filter((s) => s !== id),
      }),
    skipStep: (id) =>
      update({
        ...state,
        skipped: Array.from(new Set([...state.skipped, id])),
        completed: state.completed.filter((c) => c !== id),
      }),
    loadSampleData: () =>
      update({
        ...state,
        sampleDataLoaded: true,
        completed: Array.from(new Set([...state.completed, "connect"])),
        skipped: state.skipped.filter((s) => s !== "connect"),
      }),
    leaveFirstRun: () => update({ ...state, leftFirstRun: true }),
    dismissCard: () => update({ ...state, cardDismissed: true }),
    joinAsTeammate: (workspace, role) =>
      update({ ...DEFAULT, joined: { workspace, role } }),
    dismissWelcome: () => update({ ...state, joined: null }),
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useOnboarding(): OnboardingCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useOnboarding must be used within OnboardingProvider");
  return ctx;
}
