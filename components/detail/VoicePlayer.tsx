"use client";

import { useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import { clsx } from "@/lib/clsx";
import { Icon } from "@/components/ui/Icon";
import { fmtSec } from "@/lib/format";
import { MARK_META } from "@/lib/scoring";
import type { Category, Moment, VoiceEvaluation } from "@/lib/types";

interface CpMark {
  t: number;
  mark: "pass" | "fail";
  ztp: boolean;
  name: string;
  line: number;
}

export function VoicePlayer({
  ev,
  cats,
  jumpApi,
}: {
  ev: VoiceEvaluation;
  cats: Category[];
  jumpApi: MutableRefObject<((line: number) => void) | null>;
}) {
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [showEn, setShowEn] = useState(false);
  const [flashLine, setFlashLine] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [volume, setVolume] = useState(80);
  const [muted, setMuted] = useState(false);

  const rafRef = useRef<number | null>(null);
  const lastRef = useRef<number>(0);
  const tRef = useRef(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const flashTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  tRef.current = t;

  const pctL = (time: number) =>
    Math.max(0, Math.min(100, (time / ev.durSec) * 100));

  // diarized speech segments
  const segs = useMemo(
    () =>
      ev.transcript.map((l, i) => ({
        who: l.who,
        start: l.t,
        end: ev.transcript[i + 1] ? ev.transcript[i + 1].t : ev.durSec,
        line: i,
      })),
    [ev],
  );

  // scored checkpoint markers → agent lane (reflect current overrides via `cats`)
  const cpMarks = useMemo<CpMark[]>(() => {
    const out: CpMark[] = [];
    cats.forEach((c) =>
      c.params.forEach((p) =>
        p.cps.forEach((cp) => {
          if (cp.mark !== "na")
            out.push({
              t: ev.transcript[cp.line].t,
              mark: cp.mark,
              ztp: !!p.ztp,
              name: p.n,
              line: cp.line,
            });
        }),
      ),
    );
    return out;
  }, [cats, ev]);

  const activeLine = useMemo(() => {
    if (t <= 0) return -1;
    let act = 0;
    ev.transcript.forEach((l, i) => {
      if (t >= l.t) act = i;
    });
    return act;
  }, [t, ev]);

  const flash = (line: number) => {
    setFlashLine(line);
    if (flashTimer.current) clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setFlashLine(null), 1600);
    const el = scrollRef.current?.querySelector(`[data-line="${line}"]`);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const seek = (time: number) => {
    const clamped = Math.max(0, Math.min(time, ev.durSec));
    setT(clamped);
    let idx = 0;
    ev.transcript.forEach((l, i) => {
      if (clamped >= l.t) idx = i;
    });
    scrollRef.current
      ?.querySelector(`[data-line="${idx}"]`)
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  // expose evidence-jump to the scorecard
  useEffect(() => {
    jumpApi.current = (line: number) => {
      seek(ev.transcript[line].t);
      flash(line);
    };
    return () => {
      jumpApi.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ev]);

  // rAF play loop
  useEffect(() => {
    if (!playing) return;
    lastRef.current = performance.now();
    const step = (now: number) => {
      const next = tRef.current + ((now - lastRef.current) / 1000) * speed;
      lastRef.current = now;
      if (next >= ev.durSec) {
        setT(ev.durSec);
        setPlaying(false);
        return;
      }
      setT(next);
      rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [playing, speed, ev.durSec]);

  useEffect(() => () => {
    if (flashTimer.current) clearTimeout(flashTimer.current);
  }, []);

  const frac = t / ev.durSec;

  // line → checkpoints / moments maps
  const lineCp: Record<number, { mark: "pass" | "fail" | "na"; name: string }[]> = {};
  cats.forEach((c) =>
    c.params.forEach((p) =>
      p.cps.forEach((cp) => {
        (lineCp[cp.line] ??= []).push({ mark: cp.mark, name: p.n });
      }),
    ),
  );
  const lineMoment: Record<number, Moment[]> = {};
  ev.moments.forEach((m) => {
    (lineMoment[m.line] ??= []).push(m);
  });

  // transcript search
  const matches = useMemo(() => {
    const qq = query.trim().toLowerCase();
    if (!qq) return [] as number[];
    return ev.transcript.reduce<number[]>((acc, l, i) => {
      if (l.text.toLowerCase().includes(qq) || l.en?.toLowerCase().includes(qq))
        acc.push(i);
      return acc;
    }, []);
  }, [query, ev]);
  const firstMatch = matches[0];
  useEffect(() => {
    if (firstMatch !== undefined) {
      scrollRef.current
        ?.querySelector(`[data-line="${firstMatch}"]`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [firstMatch]);

  const LANES: [string, string, string][] = [
    ["agent", ev.actor === "bot" ? "Bot" : "Agent", "support_agent"],
    ["customer", "Customer", "person"],
    ["moments", "Moments", "visibility"],
  ];

  return (
    <>
      {/* player */}
      <div className="border-b border-divider p-4">
        <div className="flex items-center gap-3.5">
          <button
            onClick={() => setPlaying((p) => !p)}
            className="grid size-11 shrink-0 place-items-center rounded-full bg-navy text-white shadow-e2 hover:bg-navy-hover"
          >
            <Icon name={playing ? "pause" : "play_arrow"} size={24} filled />
          </button>

          {/* timeline */}
          <div className="flex min-w-0 flex-1 items-stretch gap-3">
            <div className="flex shrink-0 flex-col gap-1.5 pt-px">
              {LANES.map(([type, name, icon]) => {
                return (
                  <div
                    key={type}
                    className={clsx(
                      "flex items-center gap-1.5 whitespace-nowrap text-[11px] font-semibold",
                      type === "agent" && "h-[26px] text-table-purple",
                      type === "customer" && "h-[26px] text-indigo",
                      type === "moments" && "h-5 text-faint",
                    )}
                  >
                    <Icon name={icon} size={15} />
                    {name}
                  </div>
                );
              })}
            </div>

            <div className="relative flex min-w-0 flex-1 flex-col gap-1.5">
              {LANES.map(([type]) => {
                const isMoments = type === "moments";
                return (
                  <div
                    key={type}
                    onClick={(e) => {
                      const r = e.currentTarget.getBoundingClientRect();
                      seek(((e.clientX - r.left) / r.width) * ev.durSec);
                    }}
                    className={clsx(
                      "relative cursor-pointer overflow-hidden rounded-md",
                      isMoments ? "h-5 bg-[#f7f7f9]" : "h-[26px] bg-[#f2f1fa]",
                    )}
                  >
                    {(type === "agent" || type === "customer") &&
                      segs
                        .filter((s) => s.who === type)
                        .map((s) => (
                          <div
                            key={s.line}
                            onClick={(e) => {
                              e.stopPropagation();
                              seek(s.start);
                              flash(s.line);
                            }}
                            className={clsx(
                              "absolute inset-y-1 rounded-[3px] hover:brightness-110",
                              type === "agent"
                                ? "bg-gradient-to-b from-[#a99ee8] to-[#7c6cd6]"
                                : "bg-gradient-to-b from-[#c8cbe6] to-[#9aa0c9]",
                            )}
                            style={{
                              left: `${pctL(s.start)}%`,
                              width: `${Math.max(0.6, pctL(s.end) - pctL(s.start))}%`,
                            }}
                          />
                        ))}

                    {type === "agent" &&
                      cpMarks.map((m, i) => (
                        <div
                          key={i}
                          title={`${m.name} · ${m.mark}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            seek(m.t);
                            flash(m.line);
                          }}
                          className={clsx(
                            "absolute top-1/2 z-[2] size-[11px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-e1 hover:scale-125",
                            m.mark === "pass" ? "bg-green-fg" : "bg-red-fg",
                            m.ztp && "ring-[3px] ring-red-fg/30",
                          )}
                          style={{ left: `${pctL(m.t)}%` }}
                        />
                      ))}

                    {isMoments &&
                      ev.moments.map((m, i) => (
                        <div
                          key={i}
                          title={m.n}
                          onClick={(e) => {
                            e.stopPropagation();
                            seek(m.t);
                            flash(m.line);
                          }}
                          className="absolute top-1/2 z-[2] size-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-faint bg-white hover:scale-125"
                          style={{ left: `${pctL(m.t)}%` }}
                        />
                      ))}
                  </div>
                );
              })}

              {/* progress + playhead overlay the whole tracks stack */}
              <div
                className="pointer-events-none absolute inset-y-0 left-0 z-[1] border-r border-navy/30 bg-primary/10"
                style={{ width: `${frac * 100}%` }}
              />
              <div
                className="pointer-events-none absolute -top-[3px] -bottom-[3px] z-[3] w-0.5 bg-navy before:absolute before:-top-1 before:-left-[3px] before:size-2 before:rounded-full before:bg-navy before:content-['']"
                style={{ left: `${frac * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* controls */}
        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-body">
          {/* skip 10s */}
          <div className="inline-flex items-center gap-0.5">
            <button
              onClick={() => seek(t - 10)}
              title="Back 10 seconds"
              className="grid size-8 place-items-center rounded-lg text-navy hover:bg-muted"
            >
              <Icon name="replay_10" size={20} />
            </button>
            <button
              onClick={() => seek(t + 10)}
              title="Forward 10 seconds"
              className="grid size-8 place-items-center rounded-lg text-navy hover:bg-muted"
            >
              <Icon name="forward_10" size={20} />
            </button>
          </div>

          {/* time */}
          <span className="font-mono font-medium">{fmtSec(t)}</span>
          <span className="text-placeholder">/</span>
          <span className="font-mono font-medium">{ev.dur}</span>

          {/* speed */}
          <div className="inline-flex overflow-hidden rounded-md border border-border">
            {[1, 1.5, 2].map((s) => (
              <button
                key={s}
                onClick={() => setSpeed(s)}
                className={clsx(
                  "px-2 py-1 text-[11px] font-semibold",
                  speed === s ? "bg-navy text-white" : "bg-white text-body",
                )}
              >
                {s}×
              </button>
            ))}
          </div>

          {/* volume */}
          <div className="inline-flex items-center gap-1.5">
            <button
              onClick={() => setMuted((m) => !m)}
              title={muted ? "Unmute" : "Mute"}
              className="grid size-8 place-items-center rounded-lg text-navy hover:bg-muted"
            >
              <Icon
                name={muted || volume === 0 ? "volume_off" : volume < 50 ? "volume_down" : "volume_up"}
                size={20}
              />
            </button>
            <input
              type="range"
              min={0}
              max={100}
              value={muted ? 0 : volume}
              onChange={(e) => {
                setVolume(Number(e.target.value));
                setMuted(false);
              }}
              aria-label="Volume"
              className="h-1 w-20 cursor-pointer accent-primary"
            />
          </div>

          {/* search transcript */}
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-white px-2.5 py-1.5">
            <Icon name="search" size={16} className="text-faint" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search transcript…"
              className="w-32 border-none bg-transparent text-[12px] text-fg outline-none placeholder:text-placeholder"
            />
            {query.trim() && (
              <span className="whitespace-nowrap text-[11px] font-semibold text-faint">
                {matches.length} match{matches.length === 1 ? "" : "es"}
              </span>
            )}
          </div>

          {/* English + info */}
          <label className="ml-auto inline-flex cursor-pointer items-center gap-1.5 font-medium">
            <span
              title="Show an English translation beneath each transcript line"
              className="grid place-items-center text-faint hover:text-table-purple"
            >
              <Icon name="info" size={15} />
            </span>
            <Toggle on={showEn} onClick={() => setShowEn((v) => !v)} />
            English
          </label>
        </div>
      </div>

      {/* transcript */}
      <div ref={scrollRef} className="max-h-[520px] overflow-y-auto py-1.5">
        {ev.transcript.map((l, i) => {
          const cps = (lineCp[i] || []).filter((x) => x.mark !== "na");
          const hasFail = cps.some((x) => x.mark === "fail");
          const moments = lineMoment[i] || [];
          const isActive = activeLine === i;
          const isFlash = flashLine === i;
          const isMatch = query.trim() !== "" && matches.includes(i);
          return (
            <div
              key={i}
              data-line={i}
              onClick={() => seek(l.t)}
              className={clsx(
                "flex cursor-pointer gap-3 border-l-[3px] px-[18px] py-2.5 transition-colors",
                isFlash
                  ? "border-amber-fg bg-[#fffdf3]"
                  : isMatch
                    ? "border-amber-fg bg-amber-bg/60"
                    : isActive
                      ? "border-primary bg-purple-bg"
                      : hasFail
                        ? "border-red-fg bg-red-bg"
                        : "border-transparent",
              )}
            >
              <div className="w-10 shrink-0 pt-0.5 font-mono text-[11px] text-faint">
                {fmtSec(l.t)}
              </div>
              <div className="min-w-0 flex-1">
                <div
                  className={clsx(
                    "mb-0.5 text-[11px] font-bold uppercase tracking-[0.03em]",
                    l.who === "agent" ? "text-table-purple" : "text-indigo",
                  )}
                >
                  {l.name}
                </div>
                <div
                  className={clsx(
                    "text-[13.5px] leading-relaxed text-fg",
                    hasFail && "font-medium",
                  )}
                >
                  {l.text}
                </div>
                {showEn && l.en && (
                  <div className="mt-0.5 text-xs italic text-faint">{l.en}</div>
                )}
                {(cps.length > 0 || moments.length > 0) && (
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {cps.map((x, j) => (
                      <span
                        key={`c${j}`}
                        className={clsx(
                          "inline-flex items-center gap-0.5 rounded-[5px] border px-1.5 py-0.5 text-[10.5px] font-semibold",
                          x.mark === "pass"
                            ? "border-green-bd bg-green-bg text-green-fg"
                            : "border-red-bd bg-red-bg text-red-fg",
                        )}
                      >
                        <Icon name={MARK_META[x.mark].icon} size={12} />
                        {x.name}
                      </span>
                    ))}
                    {moments.map((m, j) => (
                      <span
                        key={`m${j}`}
                        className="inline-flex items-center gap-0.5 rounded-[5px] border border-dashed border-border bg-white px-1.5 py-0.5 text-[10.5px] font-semibold text-body"
                      >
                        <Icon name="visibility" size={12} />
                        {m.n}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

export function Toggle({ on, onClick }: { on: boolean; onClick: () => void }) {
  return (
    <span
      onClick={onClick}
      className={clsx(
        "relative inline-block h-[19px] w-[34px] shrink-0 rounded-full transition-colors",
        "after:absolute after:top-0.5 after:size-[15px] after:rounded-full after:bg-white after:shadow-e1 after:transition-all after:content-['']",
        on ? "bg-primary after:left-[17px]" : "bg-[#d9d6ef] after:left-0.5",
      )}
    />
  );
}
