"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { GrainGradient } from "@paper-design/shaders-react";
import { Icon } from "@/components/ui/Icon";
import { useOnboarding } from "@/components/onboarding/OnboardingProvider";

export default function OnboardingScreen() {
  const router = useRouter();
  const { reset } = useOnboarding();

  function signIn(e: React.FormEvent) {
    e.preventDefault();
    reset(); // normal mode
    router.push("/");
  }

  return (
    <section className="min-h-screen bg-white p-3 text-fg antialiased [font-synthesis:none]">
      <div className="grid min-h-[calc(100vh-1.5rem)] gap-6 lg:grid-cols-[1.02fr_0.98fr]">
        {/* ---------------- form column ---------------- */}
        <div className="flex min-h-[720px] items-center rounded-2xl border border-border bg-white px-6 py-12 sm:px-10 lg:min-h-0 lg:px-14 xl:px-20">
          <div className="mx-auto w-full max-w-[440px]">
            {/* brand mark */}
            <div className="flex items-center gap-2.5">
              <div className="grid size-[38px] place-items-center rounded-[11px] bg-gradient-to-br from-navy to-primary text-white shadow-e2">
                <Icon name="graphic_eq" filled size={22} />
              </div>
              <div className="text-[18px] font-bold tracking-[-0.3px] text-navy">
                Claralens
                <small className="block text-[10px] font-normal uppercase tracking-[0.5px] text-faint">
                  Quality Intelligence
                </small>
              </div>
            </div>

            <div className="mt-11">
              <h1 className="text-3xl font-bold tracking-[-0.02em] text-title sm:text-4xl lg:text-[40px] lg:leading-[1.05]">
                Welcome back
              </h1>
              <p className="mt-3 text-base leading-snug text-body sm:text-lg">
                Sign in to review conversations, calibrate scores, and keep
                every interaction on quality.
              </p>
            </div>

            <form onSubmit={signIn} className="mt-10 space-y-5">
              <Field
                label="Work email"
                type="email"
                placeholder="you@company.com"
                defaultValue="priya@acmecollections.com"
                autoComplete="email"
              />

              <div>
                <Field
                  label="Password"
                  type="password"
                  placeholder="••••••••"
                  defaultValue="demo"
                  autoComplete="current-password"
                />
                <div className="mt-2 text-right">
                  <Link
                    href="/forgot"
                    className="text-[13px] font-semibold text-primary underline-offset-2 hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
              </div>

              <button
                type="submit"
                className="mt-2 flex h-12 w-full items-center justify-center rounded-[10px] bg-navy text-base font-bold text-white shadow-e1 transition-[transform,background] hover:bg-navy-hover active:scale-[0.98]"
              >
                Sign in
              </button>
            </form>
          </div>
        </div>

        {/* ---------------- brand gradient panel ---------------- */}
        <div className="relative hidden overflow-hidden rounded-2xl bg-navy p-8 text-white sm:p-12 lg:flex">
          <GrainGradient
            speed={1}
            scale={1}
            rotation={0}
            offsetX={0}
            offsetY={0}
            softness={0.55}
            intensity={0.5}
            noise={0.22}
            shape="corners"
            frame={2854.5}
            colors={["#b4b4ec", "#7c6cd6", "#8a38f5", "#ffffff"]}
            colorBack="#00000000"
            className="absolute inset-0 bg-navy"
          />

          <div className="relative z-10 flex h-full w-full flex-col justify-between">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/70">
              <span className="size-1.5 rounded-full bg-secondary" />
              AI evaluation · Voice &amp; text
            </div>

            <h2 className="max-w-[560px] text-4xl font-bold tracking-[-0.03em] text-white sm:text-5xl lg:text-[56px] lg:leading-[1.02]">
              Quality intelligence
              <br />
              for every conversation.
            </h2>

            <p className="max-w-[430px] text-base text-white/75 lg:text-lg">
              Every call and chat scored, calibrated, and explainable — so your
              team coaches on what actually moves quality.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Field({
  label,
  ...rest
}: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-semibold text-title">
        {label}
      </span>
      <input
        {...rest}
        className="h-12 w-full rounded-[10px] border border-border bg-white px-4 text-[15px] text-fg outline-none transition-colors placeholder:text-placeholder focus:border-primary focus:ring-2 focus:ring-primary/20"
      />
    </label>
  );
}
