"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { OnboardingMode } from "@/lib/types";

const STORAGE_KEY = "claralens.onboarding.mode";

type OnboardingCtx = {
  mode: OnboardingMode;
  setFirstRun: () => void;
  reset: () => void;
};

const Ctx = createContext<OnboardingCtx | null>(null);

export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<OnboardingMode>("normal");

  // Hydrate from localStorage after mount (avoids SSR/client mismatch).
  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "firstrun") {
      // Reading localStorage must happen post-mount to avoid an SSR/client hydration mismatch.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMode("firstrun");
    }
  }, []);

  function persist(next: OnboardingMode) {
    setMode(next);
    window.localStorage.setItem(STORAGE_KEY, next);
  }

  const value: OnboardingCtx = {
    mode,
    setFirstRun: () => persist("firstrun"),
    reset: () => persist("normal"),
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useOnboarding(): OnboardingCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useOnboarding must be used within OnboardingProvider");
  return ctx;
}
