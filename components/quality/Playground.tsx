"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { Modal, Field, Select } from "@/components/ui/Modal";
import { Hint } from "@/components/ui/blocks";
import { useToast } from "@/components/ui/Toast";
import { PLAYGROUND_SETS, type Detector } from "@/lib/data/detectors";
import { EVALUATIONS } from "@/lib/data/evaluations";
import { fmtSec } from "@/lib/format";

interface RunResult {
  rate: number;
  fired: number;
  total: number;
  hits: { id: string; t: number; text: string }[];
  misses: { id: string; t: number; text: string }[];
}

function samplePool() {
  const pool: { id: string; t: number; text: string }[] = [];
  Object.values(EVALUATIONS).forEach((ev) =>
    ev.transcript.forEach((l) => {
      if (l.who === "agent") pool.push({ id: ev.id, t: l.t, text: l.text });
    }),
  );
  return pool;
}

export function Playground({ detector, onClose }: { detector: Detector; onClose: () => void }) {
  const toast = useToast();
  const [setId, setSetId] = useState(PLAYGROUND_SETS[0].id);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RunResult | null>(null);

  const run = () => {
    const set = PLAYGROUND_SETS.find((s) => s.id === setId)!;
    setLoading(true);
    setResult(null);
    setTimeout(() => {
      const rate = Math.max(3, Math.min(46, (detector.fires % 44) + 6));
      const pool = samplePool();
      setResult({
        rate,
        fired: Math.round((set.n * rate) / 100),
        total: set.n,
        hits: pool.slice(0, 2),
        misses: pool.slice(4, 5),
      });
      setLoading(false);
      toast("Playground run complete", "science");
    }, 650);
  };

  const set = PLAYGROUND_SETS.find((s) => s.id === setId)!;

  return (
    <Modal
      title={<><Icon name="science" size={18} />Playground · {detector.name} {detector.ver}</>}
      onClose={onClose}
      maxWidth={560}
      footer={<button onClick={onClose} className="inline-flex h-[34px] items-center rounded-lg border border-border bg-white px-3 text-xs font-bold text-navy hover:bg-muted">Close</button>}
    >
      <Hint>Test the detector against historical interactions before assigning it. {detector.type === "instr" ? "Required for AI detectors (D10)." : "Optional for rule detectors."}</Hint>
      <div className="mt-3 flex items-end gap-3">
        <div className="flex-1"><Field label="Sample set"><Select options={PLAYGROUND_SETS.map((s) => s.label)} value={set.label} onChange={(e) => setSetId(PLAYGROUND_SETS.find((s) => s.label === e.target.value)!.id)} /></Field></div>
        <button onClick={run} className="mb-3.5 inline-flex h-9 items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover"><Icon name="play_arrow" size={16} />Run</button>
      </div>

      {loading && <Hint icon="progress_activity">Running against {set.n.toLocaleString()} interactions…</Hint>}

      {result && (
        <>
          <div className="grid grid-cols-3 gap-3">
            {[[`${result.rate}%`, "fire rate"], [result.fired.toLocaleString(), `fired / ${result.total.toLocaleString()}`], [`~${Math.max(1, Math.round(result.rate / 7))}%`, "est. false positive"]].map(([v, l]) => (
              <div key={l} className="rounded-xl border border-border bg-wash p-3 text-center"><b className="block text-lg font-bold text-title">{v}</b><span className="text-[11px] text-body">{l}</span></div>
            ))}
          </div>
          <SamplesBlock label="Sample hits" rows={result.hits} />
          <SamplesBlock label="Sample misses" rows={result.misses} />
          <Hint icon="check_circle" className="mt-3 border-green-bd bg-green-bg text-green-fg">Run recorded — this detector can now be assigned to a template.</Hint>
        </>
      )}
    </Modal>
  );
}

function SamplesBlock({ label, rows }: { label: string; rows: { id: string; t: number; text: string }[] }) {
  return (
    <>
      <div className="mb-1.5 mt-3 text-[11px] font-bold uppercase tracking-[0.06em] text-faint">{label}</div>
      {rows.length ? rows.map((p, i) => (
        <div key={i} className="mb-1.5 rounded-lg border border-border bg-white p-2.5">
          <span className="font-mono text-[11px] text-faint">{p.id} · {fmtSec(p.t)}</span>
          <div className="text-[12.5px] text-title">{p.text.slice(0, 96)}{p.text.length > 96 ? "…" : ""}</div>
        </div>
      )) : <div className="text-[13px] text-faint">No samples</div>}
    </>
  );
}
