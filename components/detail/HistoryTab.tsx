"use client";

import { useRouter } from "next/navigation";
import { clsx } from "@/lib/clsx";
import { Icon } from "@/components/ui/Icon";
import { Chip } from "@/components/ui/Chip";
import { ChannelBadge } from "@/components/ui/Badges";
import { gradeColor, STATUS_META } from "@/lib/format";
import { historyFor } from "@/lib/data/crm";
import { INTERACTIONS } from "@/lib/data/interactions";
import type { EvaluationRecord } from "@/lib/types";

export function HistoryTab({ ev }: { ev: EvaluationRecord }) {
  const router = useRouter();
  const items = historyFor(ev);
  const openable = (id?: string) => !!id && INTERACTIONS.some((r) => r.id === id);

  return (
    <div className="p-4">
      <div className="mb-3 flex items-center gap-1.5 px-1 text-[11px] font-semibold uppercase tracking-[0.04em] text-faint">
        <Icon name="history" size={14} />
        Interaction history · {ev.customer}
      </div>
      <div className="flex flex-col gap-2">
        {items.map((h, i) => {
          const canOpen = openable(h.id);
          const st = STATUS_META[h.status];
          return (
            <div
              key={i}
              onClick={() => canOpen && router.push(`/interactions/${h.id}`)}
              className={clsx(
                "flex items-center gap-3 rounded-xl border border-border px-3 py-2.5",
                canOpen && "cursor-pointer hover:bg-purple-bg",
              )}
            >
              <div className="w-12 shrink-0 text-center">
                <div className="font-mono text-xs font-semibold text-title">{h.date}</div>
                <ChannelBadge channel={h.channel} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[13px] font-semibold text-title">{h.note}</div>
                <div className="mt-0.5 truncate text-[11px] text-body">{h.campaign} · {h.agent}</div>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                {h.score !== undefined ? (
                  <div className="flex items-center gap-1.5">
                    <span className="size-2 rounded-full" style={{ background: gradeColor(h.grade || "—") }} />
                    <span className="text-[15px] font-bold text-title">{h.score}</span>
                  </div>
                ) : (
                  <span className="text-placeholder">—</span>
                )}
                <Chip tone={st.tone} icon={st.icon}>{st.label}</Chip>
              </div>
              {canOpen && <Icon name="chevron_right" size={16} className="shrink-0 text-faint" />}
            </div>
          );
        })}
      </div>
    </div>
  );
}
