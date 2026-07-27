"use client";

import { useMemo, useRef, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { clsx } from "@/lib/clsx";
import { Icon } from "@/components/ui/Icon";
import { Chip } from "@/components/ui/Chip";
import { ChannelBadge, ActorBadge } from "@/components/ui/Badges";
import {
  STATUS_META,
  gradeColor,
  parseIxDate,
  inDateRange,
  type DateRange,
} from "@/lib/format";
import type {
  Actor,
  Channel,
  Interaction,
  InteractionStatus,
} from "@/lib/types";

interface Filters {
  channel: Channel | null;
  actor: Actor | null;
  status: InteractionStatus | null;
  assignment: string | null;
  ztp: boolean;
  dateRange: DateRange;
  q: string;
}

const EMPTY: Filters = {
  channel: null,
  actor: null,
  status: null,
  assignment: null,
  ztp: false,
  dateRange: "all",
  q: "",
};

const DATE_OPTIONS: [DateRange, string][] = [
  ["all", "All time"],
  ["today", "Today"],
  ["yesterday", "Yesterday"],
  ["7d", "Last 7 days"],
  ["30d", "Last 30 days"],
  ["month", "This month"],
];

const CHANNEL_OPTIONS: [Channel, string, string][] = [
  ["voice", "Voice", "call"],
  ["whatsapp", "WhatsApp", "chat"],
  ["sms", "SMS", "sms"],
  ["email", "Email", "mail"],
];

const STATUS_OPTIONS: [InteractionStatus, string, string][] = [
  ["evaluated", "Evaluated", "check_circle"],
  ["under-review", "Under review", "gavel"],
  ["overridden", "Has override", "edit"],
  ["rebutted", "Rebutted", "reply"],
  ["not-evaluable", "Not evaluable", "block"],
];

function FilterPill({
  active,
  icon,
  label,
  onClick,
}: {
  active: boolean;
  icon: string;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={clsx(
        "inline-flex h-[30px] items-center gap-1.5 rounded-lg px-[11px] text-[12.5px] font-semibold transition-colors",
        active
          ? "bg-[#27292b] text-white shadow-e2"
          : "bg-[#f7f7f8] text-[#181a1b] hover:bg-[#e8e8e8]",
      )}
    >
      <Icon name={icon} size={16} />
      {label}
    </button>
  );
}

export function InteractionsTable({
  interactions,
}: {
  interactions: Interaction[];
}) {
  const router = useRouter();
  const [filters, setFilters] = useState<Filters>(EMPTY);
  const [open, setOpen] = useState(false);
  const popRef = useRef<HTMLDivElement>(null);

  // reference date = newest interaction (relative date ranges anchor here)
  const refDate = useMemo(() => {
    let max: Date | null = null;
    for (const r of interactions) {
      const d = parseIxDate(r.date);
      if (d && (!max || d > max)) max = d;
    }
    return max ?? new Date(2026, 6, 25);
  }, [interactions]);

  // close popover on outside click
  useEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent) {
      if (popRef.current && !popRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("click", onDoc);
    return () => document.removeEventListener("click", onDoc);
  }, [open]);

  const assignmentOptions = useMemo(
    () => Array.from(new Set(interactions.map((r) => r.assignment).filter(Boolean))) as string[],
    [interactions],
  );

  const rows = useMemo(() => {
    const q = filters.q.toLowerCase();
    return interactions.filter((r) => {
      if (filters.channel && r.channel !== filters.channel) return false;
      if (filters.actor && r.actor !== filters.actor) return false;
      if (filters.status && r.status !== filters.status) return false;
      if (filters.assignment && r.assignment !== filters.assignment) return false;
      if (filters.ztp && !r.ztp) return false;
      if (
        filters.dateRange !== "all" &&
        !inDateRange(r.date, filters.dateRange, refDate)
      )
        return false;
      if (q && !(r.id + r.who + r.customer + r.campaign).toLowerCase().includes(q))
        return false;
      return true;
    });
  }, [interactions, filters, refDate]);

  const activeCount =
    (filters.channel ? 1 : 0) +
    (filters.actor ? 1 : 0) +
    (filters.status ? 1 : 0) +
    (filters.assignment ? 1 : 0) +
    (filters.ztp ? 1 : 0) +
    (filters.dateRange !== "all" ? 1 : 0);

  const set = <K extends keyof Filters>(key: K, val: Filters[K]) =>
    setFilters((f) => ({ ...f, [key]: val }));

  const toggle = <K extends keyof Filters>(key: K, val: Filters[K]) =>
    setFilters((f) => ({ ...f, [key]: f[key] === val ? (null as Filters[K]) : val }));

  return (
    <>
      {/* toolbar */}
      <div className="mb-4 flex flex-wrap items-center justify-end gap-2">
        <div className="mr-auto flex h-10 w-full max-w-[260px] flex-[0_0_260px] items-center gap-2 rounded-[10px] border border-navy/10 bg-white px-3 text-muted-fg">
          <Icon name="search" size={19} />
          <input
            value={filters.q}
            onChange={(e) => set("q", e.target.value)}
            placeholder="Search by ID, agent, customer…"
            className="flex-1 border-none bg-transparent text-[13px] text-fg outline-none placeholder:text-placeholder"
          />
        </div>

        <button className="inline-flex h-[34px] items-center gap-1.5 rounded-lg border border-border bg-white px-3 text-xs font-semibold text-navy hover:bg-muted">
          <Icon name="download" size={16} />
          Export
        </button>
        <button className="inline-flex h-[34px] items-center gap-1.5 rounded-lg border border-border bg-white px-3 text-xs font-semibold text-navy hover:bg-muted">
          <Icon name="view_column" size={16} />
          Columns
        </button>

        {/* more filters */}
        <div className="relative" ref={popRef}>
          <button
            onClick={() => setOpen((o) => !o)}
            className={clsx(
              "inline-flex h-[34px] items-center gap-1.5 rounded-lg px-3 text-[13px] font-semibold transition-colors",
              open ? "bg-navy text-white" : "bg-secondary text-[#121024]",
            )}
          >
            <Icon name="tune" size={16} />
            More filters
            {activeCount > 0 && (
              <span
                className={clsx(
                  "grid size-[18px] place-items-center rounded-full text-[10px] font-bold",
                  open ? "bg-white text-navy" : "bg-navy text-white",
                )}
              >
                {activeCount}
              </span>
            )}
          </button>

          {open && (
            <div className="absolute right-0 z-40 mt-2 w-[320px] rounded-2xl border border-border bg-white p-4 shadow-pop">
              <div className="mb-3">
                <div className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.04em] text-body">
                  Date range
                </div>
                <select
                  value={filters.dateRange}
                  onChange={(e) => set("dateRange", e.target.value as DateRange)}
                  className="h-9 w-full rounded-lg border border-border bg-white px-2.5 text-[13px] text-fg outline-none"
                >
                  {DATE_OPTIONS.map(([v, t]) => (
                    <option key={v} value={v}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <FilterGroup label="Channel">
                {CHANNEL_OPTIONS.map(([v, label, icon]) => (
                  <FilterPill
                    key={v}
                    active={filters.channel === v}
                    icon={icon}
                    label={label}
                    onClick={() => toggle("channel", v)}
                  />
                ))}
              </FilterGroup>

              <FilterGroup label="Actor">
                <FilterPill
                  active={filters.actor === "human"}
                  icon="person"
                  label="Human"
                  onClick={() => toggle("actor", "human")}
                />
                <FilterPill
                  active={filters.actor === "bot"}
                  icon="smart_toy"
                  label="Bot"
                  onClick={() => toggle("actor", "bot")}
                />
              </FilterGroup>

              <FilterGroup label="Status">
                {STATUS_OPTIONS.map(([v, label, icon]) => (
                  <FilterPill
                    key={v}
                    active={filters.status === v}
                    icon={icon}
                    label={label}
                    onClick={() => toggle("status", v)}
                  />
                ))}
              </FilterGroup>

              {assignmentOptions.length > 0 && (
                <FilterGroup label="Assignment">
                  {assignmentOptions.map((a) => (
                    <FilterPill
                      key={a}
                      active={filters.assignment === a}
                      icon="assignment_turned_in"
                      label={a}
                      onClick={() => toggle("assignment", a)}
                    />
                  ))}
                </FilterGroup>
              )}

              <FilterGroup label="Zero-tolerance">
                <FilterPill
                  active={filters.ztp}
                  icon="gpp_bad"
                  label="ZTP flagged"
                  onClick={() => set("ztp", !filters.ztp)}
                />
              </FilterGroup>

              <div className="mt-3 flex items-center justify-between border-t border-divider pt-3">
                <button
                  onClick={() => setFilters(EMPTY)}
                  className="text-[13px] font-medium text-primary hover:underline"
                >
                  Clear all
                </button>
                <button
                  onClick={() => setOpen(false)}
                  className="inline-flex h-[34px] items-center rounded-[10px] bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* table */}
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-e1">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr>
                {[
                  "#",
                  "ID",
                  "Agent",
                  "Customer",
                  "Channel",
                  "Actor",
                  "Campaign",
                  "Template",
                  "Checkpoints",
                  "Score",
                  "Status",
                  "When",
                ].map((h) => (
                  <th
                    key={h}
                    className="whitespace-nowrap border-b border-border bg-[#fafafb] px-4 py-3 text-[11px] font-bold uppercase tracking-[0.04em] text-body"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => {
                const st = STATUS_META[r.status];
                return (
                  <tr
                    key={r.id}
                    onClick={() => router.push(`/interactions/${r.id}`)}
                    className="cursor-pointer border-b border-divider transition-colors last:border-none hover:bg-purple-bg"
                  >
                    <td className="w-[34px] px-4 py-3 text-center text-xs font-semibold text-faint">
                      {i + 1}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-[13px] text-title">
                      {r.id}
                      {r.ztp && (
                        <Icon
                          name="gpp_bad"
                          size={14}
                          title="ZTP flag"
                          className="ml-1 align-[-2px] text-red-fg"
                        />
                      )}
                    </td>
                    <td className="px-4 py-3 text-[13px]">
                      <b className="font-semibold text-title">{r.who}</b>
                    </td>
                    <td className="px-4 py-3 text-[13px]">
                      <b className="font-semibold text-title">{r.customer}</b>
                      <span className="block font-mono text-[11px] text-faint">
                        {r.phone}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <ChannelBadge channel={r.channel} />
                    </td>
                    <td className="px-4 py-3">
                      <ActorBadge actor={r.actor} />
                    </td>
                    <td className="px-4 py-3 text-[12.5px] text-title">
                      {r.campaign}
                    </td>
                    <td className="px-4 py-3">
                      <Chip className="font-medium">{r.template}</Chip>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      {r.cp ? (
                        <>
                          <span className="font-mono font-semibold text-title">
                            {r.cp.s}/{r.cp.t}
                          </span>
                          {r.cp.na > 0 && (
                            <span className="text-[11px] text-faint">
                              {" "}
                              · {r.cp.na} n/a
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="text-placeholder">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {r.score ? (
                        <div className="flex items-center gap-2">
                          <span
                            className="size-2 rounded-full"
                            style={{ background: gradeColor(r.grade) }}
                          />
                          <span className="text-[15px] font-bold text-title">
                            {r.score}
                          </span>
                          <span className="text-[11px] text-faint">
                            {r.grade}
                          </span>
                        </div>
                      ) : (
                        <span className="text-placeholder">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <Chip tone={st.tone} icon={st.icon}>
                        {st.label}
                      </Chip>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-body">
                      {r.date}
                    </td>
                  </tr>
                );
              })}
              {rows.length === 0 && (
                <tr>
                  <td
                    colSpan={12}
                    className="px-4 py-16 text-center text-sm text-faint"
                  >
                    No interactions match these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* foot */}
        <div className="flex items-center justify-between border-t border-divider px-4 py-3 text-xs text-body">
          <span>
            Showing <b>{rows.length}</b> of {interactions.length} · 200,412 total
            this month
          </span>
          <div className="flex gap-1">
            {["‹", "1", "2", "3", "…", "›"].map((p, idx) => (
              <button
                key={idx}
                className={clsx(
                  "grid h-7 min-w-7 place-items-center rounded-md px-2 text-xs",
                  p === "1"
                    ? "bg-navy font-bold text-white"
                    : "text-body hover:bg-muted",
                )}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

function FilterGroup({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-3">
      <div className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.04em] text-body">
        {label}
      </div>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}
