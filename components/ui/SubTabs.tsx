"use client";

import { clsx } from "@/lib/clsx";
import { Icon } from "@/components/ui/Icon";

export interface TabDef {
  id: string;
  label: string;
  icon: string;
  count?: number;
  soon?: boolean;
}

export function SubTabs({
  tabs,
  active,
  onChange,
}: {
  tabs: TabDef[];
  active: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="mb-4 flex flex-wrap gap-1.5 border-b border-border pb-0.5">
      {tabs.map((t) => {
        const on = t.id === active;
        return (
          <button
            key={t.id}
            onClick={() => onChange(t.id)}
            className={clsx(
              "inline-flex items-center gap-1.5 rounded-t-[10px] px-3.5 py-2.5 text-[13px] font-semibold transition-colors",
              on
                ? "bg-sb-active-bg text-sb-active-text"
                : "text-body hover:bg-sb-hover-bg hover:text-sb-hover-text",
              t.soon && "opacity-70",
            )}
          >
            <Icon name={t.icon} size={17} filled={on} />
            {t.label}
            {t.count ? (
              <span className="grid h-[18px] min-w-[18px] place-items-center rounded-full bg-table-purple px-1.5 text-[11px] font-bold text-white">
                {t.count}
              </span>
            ) : t.soon ? (
              <span className="rounded-full bg-muted px-1.5 py-0.5 text-[9px] font-semibold uppercase text-faint">
                soon
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
