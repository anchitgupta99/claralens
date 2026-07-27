"use client";

import { useEffect, useRef, useState } from "react";
import { clsx } from "@/lib/clsx";
import { Icon } from "@/components/ui/Icon";

export function MultiSelect({
  options,
  selected,
  onChange,
  placeholder = "Any",
}: {
  options: string[];
  selected: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("click", onDoc);
    return () => document.removeEventListener("click", onDoc);
  }, [open]);

  const toggle = (o: string) =>
    onChange(selected.includes(o) ? selected.filter((s) => s !== o) : [...selected, o]);

  const summary =
    selected.length === 0 ? placeholder : selected.length === 1 ? selected[0] : `${selected.length} selected`;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={clsx(
          "flex h-9 w-full items-center justify-between gap-2 rounded-lg border bg-white px-2.5 text-left text-[13px] outline-none",
          open ? "border-primary" : "border-border",
        )}
      >
        <span className={clsx("truncate", selected.length === 0 ? "text-placeholder" : "text-fg")}>{summary}</span>
        <Icon name="expand_more" size={18} className="shrink-0 text-faint" />
      </button>
      {open && (
        <div className="absolute z-40 mt-1 max-h-60 w-full min-w-[180px] overflow-auto rounded-xl border border-border bg-white p-1 shadow-pop">
          {selected.length > 0 && (
            <button
              type="button"
              onClick={() => onChange([])}
              className="mb-1 flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12px] font-medium text-primary hover:bg-muted"
            >
              <Icon name="close" size={14} />Clear all
            </button>
          )}
          {options.map((o) => {
            const on = selected.includes(o);
            return (
              <button
                key={o}
                type="button"
                onClick={() => toggle(o)}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[13px] text-title hover:bg-muted"
              >
                <span className={clsx("grid size-4 shrink-0 place-items-center rounded border", on ? "border-primary bg-primary text-white" : "border-border bg-white")}>
                  {on && <Icon name="check" size={12} />}
                </span>
                <span className="truncate">{o}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
