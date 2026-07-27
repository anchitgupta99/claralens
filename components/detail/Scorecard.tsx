"use client";

import { clsx } from "@/lib/clsx";
import { Icon } from "@/components/ui/Icon";
import { scoreColor } from "@/lib/format";
import { MARK_META } from "@/lib/scoring";
import type { Category, Checkpoint, Mark, Parameter } from "@/lib/types";

export interface Delta {
  beforeParam: number | null;
  afterParam: number | null;
  beforeTotal: number;
  afterTotal: number;
  ztpChange: boolean;
}

interface ScorecardProps {
  cats: Category[];
  expanded: Set<string>;
  toggleExpand: (key: string) => void;
  armed: { key: string; newMark: Mark } | null;
  arm: (key: string, cur: Mark, next: Mark) => void;
  cancelArm: () => void;
  confirm: (ci: number, pi: number, cpi: number, next: Mark) => void;
  deltaFor: (ci: number, pi: number, cpi: number, next: Mark) => Delta;
  onJump: (line: number) => void;
}

export function Scorecard(props: ScorecardProps) {
  const { cats, expanded, toggleExpand } = props;
  return (
    <div className="py-1">
      {cats.map((c, ci) => {
        // ZTP params pin to the top of their category (D8), keeping original index
        const params = c.params
          .map((p, pi) => ({ p, pi }))
          .sort((a, b) => (b.p.ztp ? 1 : 0) - (a.p.ztp ? 1 : 0));
        return (
          <div key={ci} className="border-b border-divider last:border-none">
            <div className="flex items-center gap-2.5 bg-[#fbfbfd] px-[18px] pb-2.5 pt-3">
              <span className="flex-1 text-xs font-bold uppercase tracking-[0.04em] text-title">
                {c.n}
              </span>
              <span
                className="font-mono text-sm font-bold"
                style={{ color: scoreColor((c.score || 0) / 100) }}
              >
                {c.score === null ? "—" : `${c.score}%`}
              </span>
              <span className="min-w-10 text-right text-[11px] font-semibold text-faint">
                w {c.w}%
              </span>
            </div>

            {params.map(({ p, pi }) => {
              const key = `${ci}-${pi}`;
              const open = expanded.has(key);
              return (
                <div key={key} className="border-t border-divider">
                  <div
                    onClick={() => toggleExpand(key)}
                    className="flex cursor-pointer items-center gap-2 py-[11px] pl-3.5 pr-4 hover:bg-[#fafafd]"
                  >
                    <Icon
                      name={open ? "expand_more" : "chevron_right"}
                      size={18}
                      className="shrink-0 text-faint"
                    />
                    <span className="flex flex-1 flex-wrap items-center gap-1.5 text-[13px] font-semibold text-title">
                      {p.n}
                      {p.ztp && (
                        <span className="rounded border border-red-bd bg-red-bg px-1.5 py-px text-[9px] font-bold uppercase tracking-[0.03em] text-red-fg">
                          ZTP
                        </span>
                      )}
                      {p.crit && (
                        <span className="rounded border border-amber-bd bg-amber-bg px-1.5 py-px text-[9px] font-bold uppercase tracking-[0.03em] text-amber-fg">
                          critical
                        </span>
                      )}
                    </span>
                    <span
                      title="passed / scored checkpoints"
                      className="rounded-[5px] bg-muted px-1.5 py-0.5 font-mono text-xs font-semibold text-body"
                    >
                      {p.passes}/{p.scored}
                    </span>
                    <span
                      className="min-w-[34px] text-right font-mono text-[13px] font-bold"
                      style={{ color: scoreColor((p.score || 0) / 100) }}
                    >
                      {p.score === null ? "n/a" : p.score}
                    </span>
                    <span className="min-w-10 text-right text-[11px] font-semibold text-faint">
                      w {p.w}%
                    </span>
                  </div>

                  {open && (
                    <div className="bg-[#fcfcfd]">
                      {p.cps.map((cp, cpi) => (
                        <CheckpointRow
                          key={cpi}
                          cp={cp}
                          p={p}
                          ci={ci}
                          pi={pi}
                          cpi={cpi}
                          {...props}
                        />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

function CheckpointRow({
  cp,
  p,
  ci,
  pi,
  cpi,
  armed,
  arm,
  cancelArm,
  confirm,
  deltaFor,
  onJump,
}: {
  cp: Checkpoint;
  p: Parameter;
  ci: number;
  pi: number;
  cpi: number;
} & Pick<
  ScorecardProps,
  "armed" | "arm" | "cancelArm" | "confirm" | "deltaFor" | "onJump"
>) {
  const key = `${ci}-${pi}-${cpi}`;
  const m = MARK_META[cp.mark];
  const isArmed = armed?.key === key;
  const armedMark = isArmed ? armed!.newMark : null;
  const delta = armedMark ? deltaFor(ci, pi, cpi, armedMark) : null;

  return (
    <div className="border-t border-divider py-3 pl-[38px] pr-4 first:border-none">
      <div className="flex items-start gap-2.5">
        <span
          className={clsx(
            "grid shrink-0 place-items-center pt-px",
            m.tone === "green" && "text-green-fg",
            m.tone === "red" && "text-red-fg",
            m.tone === "muted" && "text-faint",
          )}
          title={m.label}
        >
          <Icon name={m.icon} size={19} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-[13px] font-semibold leading-snug text-title">
            {cp.n}
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            <span
              className={clsx(
                "inline-flex items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-semibold",
                cp.ty === "rule"
                  ? "bg-blue-bg text-blue-fg"
                  : "bg-purple-bg text-purple-fg",
              )}
            >
              <Icon name={cp.ty === "rule" ? "rule" : "neurology"} size={12} />
              {cp.det} · {cp.ty === "rule" ? "Rule" : "AI"}
            </span>
            {cp.or !== undefined && cp.or >= 15 && (
              <span
                title="Auditor override rate"
                className="inline-flex items-center gap-0.5 rounded-[5px] border border-amber-bd bg-amber-bg px-1.5 py-0.5 text-[10.5px] font-semibold text-amber-fg"
              >
                <Icon name="flag" size={12} />
                {cp.or}% override
              </span>
            )}
          </div>
          {cp.mark === "na" && cp.na && (
            <div className="mt-1.5 flex items-start gap-1 text-[11.5px] italic text-body">
              <Icon name="info" size={13} className="not-italic text-faint" />
              {cp.na}
            </div>
          )}
        </div>
        <span className="shrink-0 whitespace-nowrap pt-0.5 font-mono text-[11px] font-semibold text-body">
          {cp.mark === "na"
            ? "—"
            : `${cp.gotPts!.toFixed(1)}/${cp.maxPts!.toFixed(1)}`}
        </span>
        <button
          title="Show evidence"
          onClick={() => onJump(cp.line)}
          className="grid size-7 shrink-0 place-items-center rounded-[7px] border border-purple-bd bg-purple-bg text-table-purple hover:bg-[#ebe3f9]"
        >
          <Icon name="my_location" size={15} />
        </button>
      </div>

      {/* override control */}
      <div className="mt-2.5 flex flex-wrap items-center gap-2 pl-8">
        <span className="text-[11px] font-semibold text-faint">Override:</span>
        <div className="inline-flex overflow-hidden rounded-[7px] border border-border">
          {(["pass", "fail", "na"] as Mark[]).map((mk) => {
            const sel = cp.mark === mk;
            const isArm = armedMark === mk;
            return (
              <button
                key={mk}
                onClick={() => arm(key, cp.mark, mk)}
                className={clsx(
                  "border-r border-border px-3 py-1 text-[11px] font-semibold last:border-none",
                  sel && mk === "pass" && "bg-green-fg text-white",
                  sel && mk === "fail" && "bg-red-fg text-white",
                  sel && mk === "na" && "bg-neutral-fg text-white",
                  !sel && "bg-white text-body hover:bg-muted",
                  isArm && "outline outline-2 -outline-offset-2 outline-navy",
                )}
              >
                {MARK_META[mk].label}
              </button>
            );
          })}
        </div>

        {delta && armedMark && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md border border-amber-bd bg-[#fffdf3] px-2.5 py-1 text-[11.5px] text-title">
              {p.n}:{" "}
              <b className="text-navy">
                {delta.beforeParam === null ? "n/a" : delta.beforeParam}
              </b>{" "}
              →{" "}
              <b className="text-navy">
                {delta.afterParam === null ? "n/a" : delta.afterParam}
              </b>{" "}
              · total <b className="text-navy">{delta.beforeTotal}</b> →{" "}
              <b className="text-navy">{delta.afterTotal}</b>
              {delta.ztpChange && (
                <span className="font-bold text-red-fg"> · ZTP change</span>
              )}
            </span>
            <button
              onClick={() => confirm(ci, pi, cpi, armedMark)}
              className="inline-flex h-[30px] items-center gap-1 rounded-[8px] bg-navy px-3 text-[11px] font-bold text-white hover:bg-navy-hover"
            >
              <Icon name="check" size={14} />
              Confirm
            </button>
            <button
              onClick={cancelArm}
              className="inline-flex h-[30px] items-center rounded-[8px] border border-border bg-white px-3 text-[11px] font-semibold text-navy hover:bg-muted"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
