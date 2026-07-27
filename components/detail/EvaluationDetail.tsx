"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { clsx } from "@/lib/clsx";
import { Icon } from "@/components/ui/Icon";
import { Chip } from "@/components/ui/Chip";
import { ChannelBadge, ActorBadge } from "@/components/ui/Badges";
import { VoicePlayer } from "@/components/detail/VoicePlayer";
import { TextThread } from "@/components/detail/TextThread";
import { CrmTab } from "@/components/detail/CrmTab";
import { HistoryTab } from "@/components/detail/HistoryTab";
import { Scorecard, type Delta } from "@/components/detail/Scorecard";
import {
  cloneCategories,
  computeModel,
  denomOf,
  MARK_META,
  verdictOf,
  ztpHits,
} from "@/lib/scoring";
import { scoreColor, STATUS_META } from "@/lib/format";
import { CURRENT_USER } from "@/lib/data/nav";
import type {
  Category,
  EvaluationRecord,
  InteractionStatus,
  Mark,
  TrailEntry,
} from "@/lib/types";

function buildModel(base: Category[], overrides: Record<string, Mark>) {
  const cats = cloneCategories(base);
  cats.forEach((c, ci) =>
    c.params.forEach((p, pi) =>
      p.cps.forEach((cp, cpi) => {
        const o = overrides[`${ci}-${pi}-${cpi}`];
        if (o) cp.mark = o;
      }),
    ),
  );
  const overall = computeModel(cats);
  return { cats, overall };
}

function nowClock() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

const TRAIL_TONE: Record<string, { color: string; icon: string }> = {
  info: { color: "#7c6cd6", icon: "bolt" },
  neutral: { color: "#999", icon: "schedule" },
  purple: { color: "#57329a", icon: "edit" },
  green: { color: "#28a745", icon: "task_alt" },
  amber: { color: "#c2750a", icon: "gavel" },
  red: { color: "#dc3545", icon: "gpp_bad" },
};

type RightTab = "score" | "crm" | "history" | "actions" | "trail";
const RIGHT_TABS: [RightTab, string, string][] = [
  ["score", "Score", "scoreboard"],
  ["crm", "CRM", "contact_page"],
  ["history", "History", "history"],
  ["actions", "Actions", "bolt"],
  ["trail", "Trail", "timeline"],
];
const ACTION_ROWS: [string, string, string, string][] = [
  ["Not evaluable", "block", "Exclude this interaction from scoring", "Marked Not Evaluable (prototype)"],
  ["Flag", "flag", "Escalate to a QA Manager for review", "Flag routed to QA Manager (prototype)"],
  ["Assign", "person_add", "Route to an auditor for manual audit", "Assigned for audit (prototype)"],
  ["Re-evaluate", "refresh", "Re-run the current template on this interaction", "Re-evaluation queued (prototype)"],
];

interface Toast {
  id: number;
  msg: string;
  icon: string;
}

export function EvaluationDetail({ ev }: { ev: EvaluationRecord }) {
  const [overrides, setOverrides] = useState<Record<string, Mark>>({});
  const [expanded, setExpanded] = useState<Set<string>>(
    () => new Set(["0-0"]), // open the first category's first parameter
  );
  const [trail, setTrail] = useState<TrailEntry[]>(ev.trail);
  const [agreed, setAgreed] = useState(false);
  const [overridden, setOverridden] = useState(false);
  const [armed, setArmed] = useState<{ key: string; newMark: Mark } | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [rightTab, setRightTab] = useState<RightTab>("score");

  const jumpApi = useRef<((line: number) => void) | null>(null);

  const model = useMemo(() => buildModel(ev.categories, overrides), [ev, overrides]);
  const ztp = ztpHits(model.cats).length > 0;
  const denom = denomOf(model.cats);
  const verdict = verdictOf(model.overall, ztp);
  const displayStatus: InteractionStatus = overridden ? "overridden" : ev.status;
  const st = STATUS_META[displayStatus];

  const toast = (msg: string, icon = "check_circle") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, msg, icon }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2600);
  };

  const deltaFor = (ci: number, pi: number, cpi: number, next: Mark): Delta => {
    const key = `${ci}-${pi}-${cpi}`;
    const beforeParam = model.cats[ci].params[pi].score ?? null;
    const beforeTotal = model.overall;
    const ztpBefore = ztpHits(model.cats).length > 0;
    const trial = buildModel(ev.categories, { ...overrides, [key]: next });
    const afterParam = trial.cats[ci].params[pi].score ?? null;
    const afterTotal = trial.overall;
    const ztpAfter = ztpHits(trial.cats).length > 0;
    return {
      beforeParam,
      afterParam,
      beforeTotal,
      afterTotal,
      ztpChange: ztpAfter !== ztpBefore,
    };
  };

  const confirm = (ci: number, pi: number, cpi: number, next: Mark) => {
    const key = `${ci}-${pi}-${cpi}`;
    const p = model.cats[ci].params[pi];
    const cp = p.cps[cpi];
    const oldMark = cp.mark;
    const d = deltaFor(ci, pi, cpi, next);
    const material = d.ztpChange;
    setOverrides((o) => ({ ...o, [key]: next }));
    setOverridden(true);
    setArmed(null);
    setTrail((t) => [
      ...t,
      {
        at: nowClock(),
        who: CURRENT_USER.name,
        act: `Flipped "${cp.n}" ${MARK_META[oldMark].label} → ${MARK_META[next].label}`,
        detail: `${p.n} ${d.beforeParam === null ? "n/a" : d.beforeParam} → ${d.afterParam === null ? "n/a" : d.afterParam} · total ${d.beforeTotal} → ${d.afterTotal}${material ? " · ZTP verdict changed" : ""}`,
        tone: material ? "red" : "purple",
        material,
      },
    ]);
    toast(
      `Override saved · total now ${d.afterTotal}${material ? " · verdict changed" : ""}`,
      "edit",
    );
  };

  const arm = (key: string, cur: Mark, next: Mark) => {
    setArmed(next === cur ? null : { key, newMark: next });
  };

  const toggleExpand = (key: string) =>
    setExpanded((prev) => {
      const s = new Set(prev);
      if (s.has(key)) s.delete(key);
      else s.add(key);
      return s;
    });

  const agree = () => {
    if (agreed) {
      toast("Already agreed", "check_circle");
      return;
    }
    setAgreed(true);
    setTrail((t) => [
      ...t,
      {
        at: nowClock(),
        who: CURRENT_USER.name,
        act: "Agreed with evaluation",
        detail: "No checkpoint marks changed",
        tone: "green",
      },
    ]);
    toast("Marked as agreed — audit closed", "task_alt");
  };

  const jump = (line: number) => jumpApi.current?.(line);

  const ringPct = model.overall / 100;
  const C = 2 * Math.PI * 36;
  const ringColor = ztp ? "#dc3545" : scoreColor(ringPct);

  return (
    <>
      {/* breadcrumb */}
      <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-faint">
        <Link href="/interactions" className="hover:text-table-purple">
          Interactions
        </Link>
        <Icon name="chevron_right" size={14} />
        <span>{ev.id}</span>
      </div>

      {/* header */}
      <div className="mb-3.5 rounded-2xl border border-border bg-white p-5 shadow-e1">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono text-[15px] font-bold text-navy">{ev.id}</span>
          <ChannelBadge channel={ev.channel} />
          <ActorBadge actor={ev.actor} />
          <Chip tone={st.tone} icon={st.icon}>
            {st.label}
          </Chip>
          {ev.ztpTags.map((t) => (
            <Chip key={t} tone="red" icon="gpp_bad">
              {t}
            </Chip>
          ))}
          <div className="ml-auto flex gap-2">
            <Link
              href="/interactions"
              className="inline-flex h-[34px] items-center gap-1.5 rounded-[10px] border border-border bg-white px-3 text-xs font-bold text-navy hover:bg-muted"
            >
              <Icon name="arrow_back" size={16} />
              Back
            </Link>
            <button
              onClick={() => toast("Share link copied (prototype)", "ios_share")}
              className="inline-flex h-[34px] items-center gap-1.5 rounded-[10px] border border-border bg-white px-3 text-xs font-bold text-navy hover:bg-muted"
            >
              <Icon name="ios_share" size={16} />
              Share
            </button>
          </div>
        </div>

        {/* meta */}
        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2.5">
          {(
            [
              ["Campaign", ev.campaign],
              [ev.actor === "bot" ? "Bot" : "Agent", ev.agent],
              ["Customer", `${ev.customer} · ${ev.phone}`],
              ["Date", ev.date],
              ["Duration", ev.dur],
              ["Language", ev.lang],
              ["Template", `${ev.template} ${ev.ver}`],
            ] as [string, string][]
          ).map(([k, v]) => (
            <div key={k} className="flex flex-col gap-px">
              <span className="text-[10.5px] font-semibold uppercase tracking-[0.05em] text-faint">
                {k}
              </span>
              <span className="text-[13px] font-semibold text-title">{v}</span>
            </div>
          ))}
        </div>

        {/* verdict + denominator */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-divider pt-3">
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={clsx(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-bold",
                verdict.tone === "red"
                  ? "bg-red-bg text-red-fg"
                  : "bg-green-bg text-green-fg",
              )}
            >
              <Icon name={verdict.icon} size={18} />
              {verdict.label}
            </span>
            <span className="text-xs text-body">
              {ztp
                ? `Auto-failed by ZTP — ${ztpHits(model.cats)
                    .map((x) => x.p.n)
                    .join(", ")}`
                : `Weighted across ${model.cats.length} categories`}
            </span>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-purple-bd bg-purple-bg px-3 py-1.5 text-[12.5px] font-medium text-title">
            <Icon name="checklist" size={16} className="text-table-purple" />
            Scored on <b className="text-navy">{denom.scored}</b> of{" "}
            <b className="text-navy">{denom.total}</b> checkpoints ·{" "}
            <b className="text-navy">{denom.na}</b> n/a
          </div>
        </div>
      </div>

      {/* grid */}
      <div className="grid grid-cols-1 items-start gap-3.5 lg:grid-cols-[1.5fr_1fr]">
        {/* LEFT: media or thread */}
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-e1">
          {ev.channel === "voice" ? (
            <VoicePlayer ev={ev} cats={model.cats} jumpApi={jumpApi} />
          ) : (
            <TextThread ev={ev} cats={model.cats} jumpApi={jumpApi} />
          )}
        </div>

        {/* RIGHT: tabbed panel */}
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-e1">
          {/* tab bar */}
          <div className="flex overflow-x-auto border-b border-divider">
            {RIGHT_TABS.map(([id, label, icon]) => (
              <button
                key={id}
                onClick={() => setRightTab(id)}
                className={clsx(
                  "-mb-px flex items-center gap-1.5 whitespace-nowrap border-b-2 px-3.5 py-3 text-[12.5px] font-semibold transition-colors",
                  rightTab === id
                    ? "border-primary text-navy"
                    : "border-transparent text-body hover:text-navy",
                )}
              >
                <Icon name={icon} size={15} filled={rightTab === id} />
                {label}
              </button>
            ))}
          </div>

          {rightTab === "score" && (
            <>
          {/* hero ring */}
          <div className="flex items-center gap-4 border-b border-divider px-5 py-[18px]">
            <div className="relative size-[84px] shrink-0">
              <svg
                width="84"
                height="84"
                style={{ transform: "rotate(-90deg)" }}
              >
                <circle cx="42" cy="42" r="36" fill="none" stroke="#eee" strokeWidth="8" />
                <circle
                  cx="42"
                  cy="42"
                  r="36"
                  fill="none"
                  stroke={ringColor}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={C}
                  strokeDashoffset={C * (1 - ringPct)}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <b className="text-[22px] font-bold leading-none text-title">
                  {model.overall}
                </b>
                <span className="mt-0.5 text-[9px] uppercase tracking-[0.05em] text-faint">
                  / 100
                </span>
              </div>
            </div>
            <div className="flex-1">
              <div className="mb-1 text-xs font-semibold text-body">
                Overall quality
              </div>
              <div className="text-xs leading-snug text-body">
                {ztp
                  ? "Parameter scores stand, but a zero-tolerance checkpoint failed — the interaction is a critical fail."
                  : "Weighted roll-up of every scored checkpoint."}
              </div>
            </div>
          </div>

          <Scorecard
            cats={model.cats}
            expanded={expanded}
            toggleExpand={toggleExpand}
            armed={armed}
            arm={arm}
            cancelArm={() => setArmed(null)}
            confirm={confirm}
            deltaFor={deltaFor}
            onJump={jump}
          />

          {/* moments block */}
          {ev.moments.length > 0 && (
            <div className="m-3.5 mt-2 rounded-xl border border-divider bg-[#fbfbfd] p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.04em] text-body">
                <Icon name="visibility" size={15} className="text-faint" />
                Moments — observed, not scored
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {ev.moments.map((m, i) => (
                  <button
                    key={i}
                    onClick={() => jump(m.line)}
                    className="inline-flex items-center gap-1.5 rounded-[7px] border border-dashed border-border bg-white px-2.5 py-1.5 text-[11.5px] font-semibold text-body hover:border-table-purple hover:text-table-purple"
                  >
                    <Icon name="visibility" size={14} />
                    {m.n}
                    <span className="font-mono text-[10.5px] text-faint">
                      {ev.channel === "voice"
                        ? `${Math.floor(m.t / 60)}:${String(m.t % 60).padStart(2, "0")}`
                        : `msg ${m.line + 1}`}
                    </span>
                  </button>
                ))}
              </div>
              <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-faint">
                <Icon name="info" size={14} />
                Promote a Moment to a scored Checkpoint from the Detector Library.
              </div>
            </div>
          )}
            </>
          )}

          {rightTab === "crm" && <CrmTab ev={ev} />}

          {rightTab === "history" && <HistoryTab ev={ev} />}

          {rightTab === "actions" && (
            <div className="flex flex-col gap-2 p-4">
              <button
                onClick={agree}
                className={clsx(
                  "flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left text-white shadow-e1",
                  agreed ? "bg-green-fg" : "bg-navy hover:bg-navy-hover",
                )}
              >
                <Icon name={agreed ? "task_alt" : "thumb_up"} size={20} />
                <span className="flex-1">
                  <span className="block text-[13px] font-bold">
                    {agreed ? "Agreed" : "Agree"}
                  </span>
                  <span className="block text-[11px] text-white/80">
                    Confirm the machine evaluation — closes the audit
                  </span>
                </span>
              </button>
              {ACTION_ROWS.map(([label, icon, desc, msg]) => (
                <button
                  key={label}
                  onClick={() => toast(msg, icon)}
                  className="flex w-full items-center gap-3 rounded-xl border border-border px-3.5 py-2.5 text-left hover:bg-muted"
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-wash text-table-purple">
                    <Icon name={icon} size={18} />
                  </span>
                  <span className="flex-1">
                    <span className="block text-[13px] font-semibold text-title">{label}</span>
                    <span className="block text-[11px] text-body">{desc}</span>
                  </span>
                  <Icon name="chevron_right" size={16} className="shrink-0 text-faint" />
                </button>
              ))}
            </div>
          )}

          {rightTab === "trail" && (
            <div>
              <div className="flex items-center justify-between gap-3 px-5 py-4">
                <h3 className="flex items-center gap-2 text-[15px] font-bold text-title">
                  Trail timeline
                  <Icon name="history" size={16} className="text-faint" />
                </h3>
                <span className="text-[11px] font-semibold uppercase tracking-[0.04em] text-faint">
                  Append-only · leaf-level
                </span>
              </div>
              <div className="px-5 pb-[18px] pt-2">
                {trail.map((t, i) => {
                  const tone = TRAIL_TONE[t.tone] || TRAIL_TONE.neutral;
                  return (
                    <div key={i} className="relative flex gap-3 py-2.5">
                      {i < trail.length - 1 && (
                        <span className="absolute left-[9px] top-[26px] -bottom-2.5 w-0.5 bg-divider" />
                      )}
                      <div
                        className="z-[1] grid size-5 shrink-0 place-items-center rounded-full text-white"
                        style={{ background: tone.color }}
                      >
                        <Icon name={tone.icon} size={12} />
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 text-[13px] font-semibold text-title">
                          {t.act}
                          {t.material && (
                            <span className="rounded border border-red-bd bg-red-bg px-1.5 py-px text-[9px] font-bold uppercase text-red-fg">
                              material
                            </span>
                          )}
                        </div>
                        <div className="mt-px text-xs text-body">{t.detail}</div>
                        <div className="mt-0.5 text-[11px] text-faint">
                          {t.who} · {t.at}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* toasts */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="flex items-center gap-2 rounded-[10px] border border-border bg-white px-3.5 py-2.5 text-[13px] font-medium text-title shadow-pop"
          >
            <Icon name={t.icon} size={18} className="text-table-purple" />
            <span>{t.msg}</span>
          </div>
        ))}
      </div>
    </>
  );
}
