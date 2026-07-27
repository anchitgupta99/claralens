"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { Chip } from "@/components/ui/Chip";
import { Hint, MiniMetric, TableCard, Th, Td } from "@/components/ui/blocks";
import { Modal, Field, Select } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { SAMPLING_RULES, sampleVolume } from "@/lib/data/quality-config";

export function SamplingRules() {
  const [newRule, setNewRule] = useState(false);
  const total = SAMPLING_RULES.reduce((a, r) => a + sampleVolume(r), 0);
  const pools = new Set(SAMPLING_RULES.map((r) => r.pool)).size;

  return (
    <>
      <Hint icon="rule" className="mb-3.5">A percentage of passes, fails, and ZTP interactions is routed to human audit, scoped by campaign/channel with an auditor pool.</Hint>
      <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-3">
        <MiniMetric label="Active rules" value={SAMPLING_RULES.length} sub="scopes" />
        <MiniMetric label="Est. audits / day" value={total.toLocaleString()} sub="across all rules" />
        <MiniMetric label="Auditor pools" value={pools} sub="assigned" />
      </div>
      <TableCard title="Sampling rules" action={<button onClick={() => setNewRule(true)} className="inline-flex h-[30px] items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover"><Icon name="add" size={16} />New rule</button>}>
        <table className="w-full border-collapse text-left">
          <thead><tr>{["Scope", "% passes", "% fails", "% ZTP", "Auditor pool", "Est. audits/day"].map((h) => <Th key={h}>{h}</Th>)}</tr></thead>
          <tbody>
            {SAMPLING_RULES.map((r) => (
              <tr key={r.scope} className="last:[&>td]:border-b-0">
                <Td className="text-[12.5px] font-semibold text-title">{r.scope}</Td>
                <Td className="font-mono">{r.passPct}%</Td>
                <Td className="font-mono">{r.failPct}%</Td>
                <Td><Chip tone="red">{r.ztpPct}%</Chip></Td>
                <Td className="text-[12.5px] text-title">{r.pool}</Td>
                <Td className="font-mono font-bold text-title">{sampleVolume(r).toLocaleString()}</Td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableCard>
      {newRule && <NewRuleModal onClose={() => setNewRule(false)} />}
    </>
  );
}

function NewRuleModal({ onClose }: { onClose: () => void }) {
  const toast = useToast();
  const base = { pass: 3000, fail: 600, ztp: 40 };
  const [pass, setPass] = useState(5);
  const [fail, setFail] = useState(20);
  const [ztp, setZtp] = useState(100);
  const vol = Math.round((base.pass * pass) / 100 + (base.fail * fail) / 100 + (base.ztp * ztp) / 100);

  const NumField = (label: string, value: number, set: (n: number) => void) => (
    <div className="flex-1">
      <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.04em] text-body">{label}</label>
      <input type="number" min={0} max={100} value={value} onChange={(e) => set(parseFloat(e.target.value) || 0)} className="h-9 w-full rounded-lg border border-border bg-white px-3 text-[13px] outline-none" />
    </div>
  );

  return (
    <Modal title="New sampling rule" onClose={onClose} maxWidth={480}
      footer={<>
        <button onClick={onClose} className="inline-flex h-[34px] items-center rounded-lg border border-border bg-white px-3 text-xs font-bold text-navy hover:bg-muted">Cancel</button>
        <button onClick={() => { onClose(); toast("Sampling rule created (prototype)", "check"); }} className="inline-flex h-[34px] items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover"><Icon name="check" size={16} />Create rule</button>
      </>}>
      <Field label="Scope"><Select options={["Collections · HDFC · voice", "Sales · Airtel · voice", "Support · ICICI · all", "All bots · all channels"]} /></Field>
      <div className="mb-3.5 flex gap-2.5">
        {NumField("% passes", pass, setPass)}
        {NumField("% fails", fail, setFail)}
        {NumField("% ZTP", ztp, setZtp)}
      </div>
      <Field label="Auditor pool"><Select options={["Collections pool (4)", "Sales pool (3)", "Support pool (5)", "Bot QA pool (2)"]} /></Field>
      <div className="rounded-xl border border-border bg-wash p-3 text-center"><b className="block text-lg font-bold text-title">{vol.toLocaleString()}</b><span className="text-[11px] text-body">est. audits / day</span></div>
    </Modal>
  );
}
