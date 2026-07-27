"use client";

import { Icon } from "@/components/ui/Icon";
import { Card, CardHead } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { ChannelBadge, ActorBadge } from "@/components/ui/Badges";
import { Hint, TableCard, Th, Td } from "@/components/ui/blocks";
import { useToast } from "@/components/ui/Toast";
import { ASSIGNMENTS, ALL_TEMPLATE_NAMES } from "@/lib/data/quality-config";

function TplSelect({ value, allowDefault, onChange }: { value: string; allowDefault?: boolean; onChange: (v: string) => void }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className="h-8 rounded-lg border border-border bg-white px-2 text-[12.5px] text-fg outline-none">
      {allowDefault && <option value="">— use default —</option>}
      {ALL_TEMPLATE_NAMES.map((n) => <option key={n} value={n}>{n}</option>)}
    </select>
  );
}

export function Assignment() {
  const toast = useToast();
  const onChange = (v: string) => toast(v ? `Assigned ${v} (prototype)` : "Reset to default (prototype)", "check");
  return (
    <>
      <Hint icon="grid_view" className="mb-3.5">Flat assignment — Campaign/Bot × Channel × Actor → Template. No inheritance or overrides. A <b>default per channel/actor</b> ensures nothing goes unscored.</Hint>

      <Card className="mb-4">
        <CardHead title="Default templates" action={<span className="text-[11px] text-faint">used when no explicit assignment exists</span>} />
        <div className="grid grid-cols-1 gap-3 px-5 pb-5 md:grid-cols-2 xl:grid-cols-3">
          {ASSIGNMENTS.defaults.map((d, i) => (
            <div key={i} className="flex items-center justify-between gap-2 rounded-xl border border-border bg-wash p-3">
              <div className="flex items-center gap-1.5"><ChannelBadge channel={d.channel} /><ActorBadge actor={d.actor} /></div>
              <TplSelect value={d.template} onChange={onChange} />
            </div>
          ))}
        </div>
      </Card>

      <TableCard title="Assignments" action={<button onClick={() => toast("New assignment (prototype)", "add")} className="inline-flex h-[30px] items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover"><Icon name="add" size={16} />New assignment</button>}>
        <table className="w-full border-collapse text-left">
          <thead><tr>{["Unit", "Type", "Channel", "Actor", "Template"].map((h) => <Th key={h}>{h}</Th>)}</tr></thead>
          <tbody>
            {ASSIGNMENTS.rows.map((r, i) => (
              <tr key={i} className="last:[&>td]:border-b-0">
                <Td><b className="text-title">{r.unit}</b></Td>
                <Td><Chip tone={r.type === "Bot" ? "blue" : "purple"}>{r.type}</Chip></Td>
                <Td><ChannelBadge channel={r.channel} /></Td>
                <Td><ActorBadge actor={r.actor} /></Td>
                <Td>
                  <div className="flex items-center gap-2">
                    {!r.template && <Chip>uses default</Chip>}
                    <TplSelect value={r.template} allowDefault onChange={onChange} />
                  </div>
                </Td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableCard>
    </>
  );
}
