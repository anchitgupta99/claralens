"use client";

import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { clsx } from "@/lib/clsx";
import { ONBOARDING_STEPS } from "@/lib/data/onboarding";
import { useOnboarding } from "@/components/onboarding/OnboardingProvider";

export function OnboardingChecklist({
  variant = "full",
}: {
  variant?: "full" | "compact";
}) {
  const { completed, skipped, completeStep, skipStep, loadSampleData } =
    useOnboarding();
  const compact = variant === "compact";

  return (
    <ol className={compact ? "flex flex-col" : "flex flex-col gap-3"}>
      {ONBOARDING_STEPS.map((step, i) => {
        const done = completed.has(step.id);
        const isSkipped = skipped.has(step.id);
        return (
          <li
            key={step.id}
            className={clsx(
              compact
                ? "flex items-center gap-3 border-b border-divider py-2.5 last:border-none"
                : "flex gap-3.5 rounded-2xl border border-border bg-card p-4 shadow-e1",
            )}
          >
            {/* indicator */}
            <div
              className={clsx(
                "grid shrink-0 place-items-center rounded-full",
                compact ? "size-6" : "mt-0.5 size-8",
                done
                  ? "bg-primary text-white"
                  : isSkipped
                    ? "bg-muted text-faint"
                    : "border border-border bg-white text-body",
              )}
            >
              {done ? (
                <Icon name="check" size={compact ? 15 : 18} />
              ) : (
                <span className={compact ? "text-[11px] font-bold" : "text-[13px] font-bold"}>
                  {i + 1}
                </span>
              )}
            </div>

            {/* body */}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className={clsx("font-semibold text-title", compact ? "text-[13px]" : "text-[14px]")}>
                  {step.title}
                </span>
                {!compact && <span className="text-[11px] text-faint">· {step.estMinutes} min</span>}
                {isSkipped && (
                  <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-faint">
                    Skipped
                  </span>
                )}
              </div>
              {!compact && <p className="mt-0.5 text-[12.5px] text-body">{step.description}</p>}

              {!done && (
                <div className={clsx("flex flex-wrap items-center gap-x-3 gap-y-1.5", compact ? "mt-1" : "mt-2.5")}>
                  <ButtonLink
                    href={step.route}
                    size="sm"
                    variant={compact ? "ghost" : "brand"}
                    icon={step.icon}
                  >
                    {step.ctaLabel}
                  </ButtonLink>
                  {!compact && (
                    <>
                      <button
                        onClick={() => completeStep(step.id)}
                        className="text-[12px] font-semibold text-primary hover:underline"
                      >
                        Mark done
                      </button>
                      {!isSkipped && (
                        <button
                          onClick={() => skipStep(step.id)}
                          className="text-[12px] font-medium text-faint hover:underline"
                        >
                          Skip
                        </button>
                      )}
                      {step.id === "connect" && (
                        <button
                          onClick={loadSampleData}
                          className="text-[12px] font-semibold text-primary hover:underline"
                        >
                          Use sample data
                        </button>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>

            {compact && done && (
              <Icon name="check_circle" filled size={18} className="text-primary" />
            )}
          </li>
        );
      })}
    </ol>
  );
}
