"use client";

import { Icon } from "@/components/ui/Icon";
import { Chip } from "@/components/ui/Chip";
import { crmFor, initialsOf } from "@/lib/data/crm";
import type { EvaluationRecord } from "@/lib/types";

export function CrmTab({ ev }: { ev: EvaluationRecord }) {
  const crm = crmFor(ev);
  const rows: [string, string][] = [
    ["Customer ID", crm.customerId],
    ["Client", ev.client],
    ["Product", crm.product],
    ["Customer since", crm.since],
    [crm.value.label, crm.value.amount],
    ["CSAT", crm.csat],
    ["Preferred language", ev.lang],
    ["Open tickets", String(crm.openTickets)],
  ];

  return (
    <div className="p-5">
      {/* profile header */}
      <div className="flex items-center gap-3">
        <div className="grid size-12 shrink-0 place-items-center rounded-full bg-gradient-to-br from-navy to-primary text-sm font-bold text-white">
          {initialsOf(ev.customer)}
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[15px] font-bold text-title">{ev.customer}</div>
          <div className="font-mono text-xs text-body">{ev.phone}</div>
        </div>
        <Chip tone={crm.risk.tone}>{crm.risk.tier} risk</Chip>
      </div>

      {/* tags */}
      {crm.tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {crm.tags.map((t) => (
            <span key={t} className="inline-flex items-center gap-1 rounded-md bg-wash px-2 py-1 text-[11.5px] font-semibold text-table-purple">
              <Icon name="sell" size={12} />
              {t}
            </span>
          ))}
        </div>
      )}

      {/* fields */}
      <div className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-divider bg-divider">
        {rows.map(([k, v]) => (
          <div key={k} className="bg-white px-3 py-2.5">
            <div className="text-[10.5px] font-semibold uppercase tracking-[0.04em] text-faint">{k}</div>
            <div className="mt-0.5 text-[13px] font-semibold text-title">{v}</div>
          </div>
        ))}
      </div>

      <div className="mt-3 flex items-center gap-1.5 text-[11px] text-faint">
        <Icon name="sync" size={13} />
        Synced from CRM · last contact {crm.lastContact} (prototype)
      </div>
    </div>
  );
}
