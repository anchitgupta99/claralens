"use client";

import { useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import { clsx } from "@/lib/clsx";
import { Icon } from "@/components/ui/Icon";
import { ChannelBadge } from "@/components/ui/Badges";
import { Toggle } from "@/components/detail/VoicePlayer";
import { MARK_META } from "@/lib/scoring";
import type { Category, Moment, TextEvaluation } from "@/lib/types";

export function TextThread({
  ev,
  cats,
  jumpApi,
}: {
  ev: TextEvaluation;
  cats: Category[];
  jumpApi: MutableRefObject<((line: number) => void) | null>;
}) {
  const isEmail = ev.channel === "email";
  const [showEn, setShowEn] = useState(false);
  const [flashLine, setFlashLine] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const flashTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasEn = ev.messages.some((m) => m.en);

  const flash = (line: number) => {
    setFlashLine(line);
    if (flashTimer.current) clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setFlashLine(null), 1600);
    scrollRef.current
      ?.querySelector(`[data-line="${line}"]`)
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  useEffect(() => {
    jumpApi.current = (line: number) => flash(line);
    return () => {
      jumpApi.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ev]);

  useEffect(() => () => {
    if (flashTimer.current) clearTimeout(flashTimer.current);
  }, []);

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

  // thread search
  const matches = useMemo(() => {
    const qq = query.trim().toLowerCase();
    if (!qq) return [] as number[];
    return ev.messages.reduce<number[]>((acc, m, i) => {
      if (
        m.text.toLowerCase().includes(qq) ||
        m.en?.toLowerCase().includes(qq) ||
        m.subject?.toLowerCase().includes(qq)
      )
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

  return (
    <>
      {/* thread head */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-divider p-4">
        <div className="flex items-center gap-2.5">
          <ChannelBadge channel={ev.channel} />
          <span className="text-[12.5px] font-medium text-body">
            {ev.messages.length} messages · {ev.customer}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {/* search thread */}
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-white px-2.5 py-1.5">
            <Icon name="search" size={16} className="text-faint" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search thread…"
              className="w-32 border-none bg-transparent text-[12px] text-fg outline-none placeholder:text-placeholder"
            />
            {query.trim() && (
              <span className="whitespace-nowrap text-[11px] font-semibold text-faint">
                {matches.length} match{matches.length === 1 ? "" : "es"}
              </span>
            )}
          </div>
          {hasEn && (
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-body">
              <span
                title="Show an English translation beneath each message"
                className="grid place-items-center text-faint hover:text-table-purple"
              >
                <Icon name="info" size={15} />
              </span>
              <Toggle on={showEn} onClick={() => setShowEn((v) => !v)} />
              English
            </label>
          )}
        </div>
      </div>

      {isEmail && ev.subject && (
        <div className="flex items-center gap-2.5 border-b border-divider bg-[#faf9fd] px-4 py-2.5">
          <span className="text-[10.5px] font-semibold uppercase tracking-[0.05em] text-faint">
            Subject
          </span>
          <span className="text-[13px] font-semibold text-title">
            {ev.subject}
          </span>
        </div>
      )}

      {/* thread */}
      <div
        ref={scrollRef}
        className="flex max-h-[540px] flex-col gap-3 overflow-y-auto bg-[#f6f6fb] p-4"
      >
        {ev.messages.map((m, i) => {
          const cps = (lineCp[i] || []).filter((x) => x.mark !== "na");
          const hasFail = cps.some((x) => x.mark === "fail");
          const moments = lineMoment[i] || [];
          const out = m.dir === "out";
          const isFlash = flashLine === i;
          const isMatch = query.trim() !== "" && matches.includes(i);
          return (
            <div
              key={i}
              data-line={i}
              onClick={() => flash(i)}
              className={clsx(
                "flex cursor-pointer flex-col",
                isEmail
                  ? "max-w-full items-stretch"
                  : out
                    ? "max-w-[80%] items-end self-end"
                    : "max-w-[80%] items-start self-start",
                isMatch && "rounded-xl ring-2 ring-amber-fg/50",
              )}
            >
              <div className="mb-0.5 flex items-baseline gap-2 px-1 text-[11px]">
                <b
                  className={clsx(
                    "font-semibold",
                    out ? "text-table-purple" : "text-indigo",
                  )}
                >
                  {m.who}
                </b>
                <span className="text-faint">{m.t}</span>
              </div>
              <div
                className={clsx(
                  "rounded-2xl px-3 py-2.5 text-[13.5px] leading-relaxed text-fg shadow-e1",
                  isFlash && "outline outline-2 outline-offset-1 outline-amber-fg",
                  isEmail
                    ? out
                      ? "border border-border border-l-[3px] border-l-table-purple bg-white"
                      : "border border-border bg-[#fcfcfd]"
                    : out
                      ? "rounded-br-[4px] border border-[#d9d9ff] bg-[#e6e6ff]"
                      : "rounded-bl-[4px] border border-border bg-white",
                  hasFail && "border-red-bd bg-red-bg",
                )}
              >
                {isEmail && m.subject && (
                  <div className="mb-1.5 border-b border-divider pb-1.5 text-xs font-bold text-title">
                    {m.subject}
                  </div>
                )}
                <div>{m.text}</div>
                {showEn && m.en && (
                  <div className="mt-1 text-xs italic text-faint">{m.en}</div>
                )}
                {m.attach && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {m.attach.map((a) => (
                      <span
                        key={a}
                        className="inline-flex items-center gap-1 rounded-md border border-purple-bd bg-white px-2 py-0.5 text-[11.5px] font-medium text-table-purple"
                      >
                        <Icon name="attach_file" size={14} />
                        {a}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              {(cps.length > 0 || moments.length > 0) && (
                <div className="mt-1.5 flex flex-wrap gap-1.5 px-1">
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
                  {moments.map((mm, j) => (
                    <span
                      key={`m${j}`}
                      className="inline-flex items-center gap-0.5 rounded-[5px] border border-dashed border-border bg-white px-1.5 py-0.5 text-[10.5px] font-semibold text-body"
                    >
                      <Icon name="visibility" size={12} />
                      {mm.n}
                    </span>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
