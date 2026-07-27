"use client";

import { useState } from "react";
import { clsx } from "@/lib/clsx";
import { Icon } from "@/components/ui/Icon";

/** Small stat tile used in metric rows. */
export function MiniMetric({
  label,
  value,
  sub,
  icon,
  tone,
}: {
  label: string;
  value: string | number;
  sub?: string;
  icon?: string;
  tone?: "red";
}) {
  return (
    <div className="rounded-2xl border border-border bg-white p-4 shadow-e1">
      <div className="flex items-center gap-1.5 text-xs font-medium text-body">
        {icon && <Icon name={icon} size={15} className="text-faint" />}
        {label}
      </div>
      <div
        className={clsx(
          "mt-1.5 text-[26px] font-bold tracking-[-0.5px]",
          tone === "red" ? "text-red-fg" : "text-title",
        )}
      >
        {value}
      </div>
      {sub && <div className="mt-1 text-[11px] text-faint">{sub}</div>}
    </div>
  );
}

/** Horizontal progress track with a label, fill, and trailing values. */
export function TrackRow({
  name,
  pct,
  fillColor,
  fillClass,
  score,
  scoreColor,
  vol,
  nameWidth = 150,
}: {
  name: React.ReactNode;
  pct: number;
  fillColor?: string;
  fillClass?: string;
  score?: string;
  scoreColor?: string;
  vol?: string;
  nameWidth?: number;
}) {
  return (
    <div className="flex items-center gap-3 px-5 py-2.5">
      <div
        className="shrink-0 text-[12.5px] font-medium text-title"
        style={{ flex: `0 0 ${nameWidth}px` }}
      >
        {name}
      </div>
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
        <div
          className={clsx("h-full rounded-full", fillClass)}
          style={{ width: `${pct}%`, background: fillColor }}
        />
      </div>
      {score !== undefined && (
        <div
          className="w-12 shrink-0 text-right font-mono text-[13px] font-bold"
          style={{ color: scoreColor }}
        >
          {score}
        </div>
      )}
      {vol !== undefined && (
        <div className="w-16 shrink-0 text-right text-[11px] text-faint">
          {vol}
        </div>
      )}
    </div>
  );
}

/** A hint / callout strip. */
export function Hint({
  icon = "info",
  children,
  tone,
  className,
}: {
  icon?: string;
  children: React.ReactNode;
  tone?: "amber" | "red";
  className?: string;
}) {
  return (
    <div
      className={clsx(
        "flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-[12.5px]",
        tone === "red"
          ? "border-red-bd bg-red-bg text-red-fg"
          : tone === "amber"
            ? "border-amber-bd bg-amber-bg text-amber-fg"
            : "border-purple-bd bg-purple-bg text-purple-fg",
        className,
      )}
    >
      <Icon name={icon} size={16} className="mt-px shrink-0" />
      <span>{children}</span>
    </div>
  );
}

/** Self-managing toggle switch that fires a callback on change. */
export function Switch({
  defaultOn = false,
  onChange,
  label,
}: {
  defaultOn?: boolean;
  onChange?: (on: boolean) => void;
  label?: boolean;
}) {
  const [on, setOn] = useState(defaultOn);
  const toggle = () => {
    const next = !on;
    setOn(next);
    onChange?.(next);
  };
  return (
    <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-body">
      <span
        onClick={toggle}
        className={clsx(
          "relative inline-block h-[19px] w-[34px] shrink-0 rounded-full transition-colors",
          "after:absolute after:top-0.5 after:size-[15px] after:rounded-full after:bg-white after:shadow-e1 after:transition-all after:content-['']",
          on ? "bg-primary after:left-[17px]" : "bg-[#d9d6ef] after:left-0.5",
        )}
      />
      {label && (on ? "On" : "Off")}
    </label>
  );
}

/** Table card wrapper with a header and optional footer. */
export function TableCard({
  title,
  action,
  children,
  foot,
}: {
  title?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
  foot?: React.ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-e1">
      {title && (
        <div className="flex items-center justify-between gap-3 px-5 py-4">
          <h3 className="flex items-center gap-2 text-[15px] font-bold text-title">
            {title}
          </h3>
          {action}
        </div>
      )}
      <div className="overflow-x-auto">{children}</div>
      {foot && (
        <div className="flex items-center justify-between border-t border-divider px-4 py-3 text-xs text-body">
          {foot}
        </div>
      )}
    </div>
  );
}

/** Standard thin table primitives matching the prototype's `.tbl`. */
export function Th({ children, className }: { children?: React.ReactNode; className?: string }) {
  return (
    <th
      className={clsx(
        "whitespace-nowrap border-b border-border bg-[#fafafb] px-4 py-3 text-left text-[11px] font-bold uppercase tracking-[0.04em] text-body",
        className,
      )}
    >
      {children}
    </th>
  );
}
export function Td({ children, className }: { children?: React.ReactNode; className?: string }) {
  return (
    <td className={clsx("border-b border-divider px-4 py-3 align-middle", className)}>
      {children}
    </td>
  );
}
