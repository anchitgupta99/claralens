"use client";

import { useMemo, useState } from "react";
import { clsx } from "@/lib/clsx";
import { Icon } from "@/components/ui/Icon";
import { Chip } from "@/components/ui/Chip";
import { Modal, Field } from "@/components/ui/Modal";
import { Hint } from "@/components/ui/blocks";
import { useToast } from "@/components/ui/Toast";
import { DetectorTypeChip, ScopeBadges } from "@/components/quality/bits";
import { templateValid, type Template } from "@/lib/data/templates";
import { DETECTORS, OVERRIDE_THRESHOLD } from "@/lib/data/detectors";

const sum = (arr: { w: number }[]) => arr.reduce((a, x) => a + (+x.w || 0), 0);

function WChip({ value }: { value: number }) {
  const ok = Math.round(value) === 100;
  return (
    <span className={clsx("inline-block min-w-[44px] rounded-md px-1.5 py-0.5 text-center font-mono text-[11px] font-bold", ok ? "bg-green-bg text-green-fg" : "bg-red-bg text-red-fg")}>
      {+value.toFixed(1)}%
    </span>
  );
}

function WInput({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <span className="inline-flex items-center rounded-lg border border-border bg-white">
      <input type="number" min={0} max={100} value={value} onChange={(e) => onChange(parseFloat(e.target.value) || 0)} className="w-14 bg-transparent px-2 py-1 text-right text-[13px] font-semibold text-title outline-none" />
      <span className="pr-2 text-[11px] text-faint">%</span>
    </span>
  );
}

export function TemplateEditor({ template, onBack }: { template: Template; onBack: () => void }) {
  const toast = useToast();
  const [tpl, setTpl] = useState<Template>(() => {
    const t = JSON.parse(JSON.stringify(template)) as Template;
    if (t.passMark == null) t.passMark = 80;
    return t;
  });
  const [picker, setPicker] = useState<{ ci: number; pi: number } | null>(null);
  const [naEdit, setNaEdit] = useState<{ ci: number; pi: number; ki: number } | null>(null);
  const [saveOpen, setSaveOpen] = useState(false);

  const patch = (fn: (draft: Template) => void) =>
    setTpl((prev) => { const next: Template = JSON.parse(JSON.stringify(prev)); fn(next); return next; });

  const used = (tpl.campaigns || 0) + (tpl.bots || 0);
  const catSum = sum(tpl.tree);
  const passMark = tpl.passMark ?? 80;

  return (
    <>
      <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-faint">
        <button onClick={onBack} className="hover:text-table-purple">Quality Setup</button>
        <Icon name="chevron_right" size={14} />
        <button onClick={onBack} className="hover:text-table-purple">Templates</button>
        <Icon name="chevron_right" size={14} />
        <span>{tpl.name}</span>
      </div>

      {/* header */}
      <div className="mb-3.5 rounded-2xl border border-border bg-white p-5 shadow-e1">
        <div className="flex flex-wrap items-center gap-3">
          <input value={tpl.name} onChange={(e) => patch((x) => { x.name = e.target.value; })} className="rounded-lg border border-border px-2.5 py-1.5 text-[17px] font-bold text-navy outline-none" />
          <span className="font-mono text-faint">{tpl.ver}</span>
          <ScopeBadges ch={tpl.ch} actor={tpl.actor} />
          <div className="ml-auto flex gap-2">
            <button onClick={onBack} className="inline-flex h-[34px] items-center gap-1.5 rounded-lg border border-border bg-white px-3 text-xs font-bold text-navy hover:bg-muted"><Icon name="arrow_back" size={16} />Back</button>
            <button onClick={() => setSaveOpen(true)} className="inline-flex h-[34px] items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover"><Icon name="save" size={16} />Save template</button>
          </div>
        </div>
        <div className="mt-3"><Hint icon="warning" tone="amber">Blast radius — changes affect <b>{used}</b> assigned campaign/bot{used !== 1 ? "s" : ""} using this template.</Hint></div>
        <div className="mt-3 flex items-center gap-2 border-t border-divider pt-3 text-[12.5px] text-body">
          <Icon name="balance" size={16} className="text-table-purple" />
          Weights must total 100% at every level
          <span className="ml-2 font-semibold">Categories:</span>
          <WChip value={catSum} />
        </div>
      </div>

      {/* pass / fail threshold */}
      <div className="mb-3.5 rounded-2xl border border-border bg-white p-5 shadow-e1">
        <div className="flex flex-wrap items-center gap-3">
          <span className="grid size-8 place-items-center rounded-lg bg-purple-bg text-purple-fg"><Icon name="flag" size={18} /></span>
          <div>
            <div className="text-[14px] font-bold text-title">Pass / fail threshold</div>
            <div className="text-[12px] text-body">Overall score an interaction must reach to be marked <span className="font-semibold text-green-fg">Pass</span>.</div>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <span className="text-[11px] font-semibold text-faint">Pass mark</span>
            <WInput value={passMark} onChange={(v) => patch((x) => { x.passMark = Math.max(0, Math.min(100, v)); })} />
          </div>
        </div>

        <div className="mt-4">
          <div className="mb-1.5 flex justify-between text-[11px] font-bold uppercase tracking-[0.04em]">
            <span className="text-red-fg">Fail · below {passMark}%</span>
            <span className="text-green-fg">Pass · {passMark}% &amp; above</span>
          </div>
          <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-muted">
            <div className="absolute inset-y-0 left-0 bg-red-fg/30" style={{ width: `${passMark}%` }} />
            <div className="absolute inset-y-0 right-0 bg-green-fg/40" style={{ left: `${passMark}%` }} />
            <div className="absolute inset-y-[-2px] w-0.5 -translate-x-1/2 bg-navy" style={{ left: `${passMark}%` }} />
          </div>
          <div className="relative mt-1 h-4 text-[10px] text-faint">
            <span className="absolute left-0">0</span>
            <span className="absolute -translate-x-1/2 font-bold text-navy" style={{ left: `${passMark}%` }}>{passMark}</span>
            <span className="absolute right-0">100</span>
          </div>
        </div>

        <div className="mt-4"><Hint icon="gpp_maybe" tone="amber">A <b>ZTP</b> breach auto-fails the interaction regardless of its score.</Hint></div>
      </div>

      {/* tree */}
      {tpl.tree.map((cat, ci) => {
        const paramSum = sum(cat.params);
        const order = [...cat.params.keys()].sort((a, b) => (cat.params[b].ztp ? 1 : 0) - (cat.params[a].ztp ? 1 : 0));
        return (
          <div key={ci} className="mb-3 overflow-hidden rounded-2xl border border-border bg-white shadow-e1">
            <div className="flex flex-wrap items-center gap-2.5 border-b border-divider bg-[#fbfbfd] px-4 py-3">
              <input value={cat.n} onChange={(e) => patch((x) => { x.tree[ci].n = e.target.value; })} className="rounded-lg border border-border px-2.5 py-1 text-[13px] font-bold text-title outline-none" />
              <span className="text-[11px] font-semibold text-faint">Category weight</span>
              <WInput value={cat.w} onChange={(v) => patch((x) => { x.tree[ci].w = v; })} />
              <WChip value={paramSum} />
              <div className="flex-1" />
              <button onClick={() => patch((x) => { x.tree[ci].params.push({ n: "New parameter", w: 0, crit: false, ztp: false, cps: [] }); })} className="grid size-7 place-items-center rounded-lg border border-border text-body hover:bg-muted" title="Add parameter"><Icon name="add" size={16} /></button>
              <button onClick={() => patch((x) => { x.tree.splice(ci, 1); })} className="grid size-7 place-items-center rounded-lg border border-border text-red-fg hover:bg-red-bg" title="Remove category"><Icon name="delete" size={16} /></button>
            </div>

            <div className="p-3">
              {order.map((pi) => {
                const p = cat.params[pi];
                const cpSum = sum(p.cps);
                return (
                  <div key={pi} className={clsx("mb-2.5 rounded-xl border last:mb-0", p.ztp ? "border-red-bd" : "border-divider")}>
                    <div className="flex flex-wrap items-center gap-2 px-3 py-2.5">
                      <input value={p.n} onChange={(e) => patch((x) => { x.tree[ci].params[pi].n = e.target.value; })} className="rounded-lg border border-border px-2.5 py-1 text-[13px] font-semibold text-title outline-none" />
                      {p.ztp && <Chip tone="red">ZTP</Chip>}
                      {p.crit && <span className="rounded border border-amber-bd bg-amber-bg px-1.5 py-px text-[9px] font-bold uppercase text-amber-fg">2× critical</span>}
                      <div className="flex-1" />
                      <label className="flex cursor-pointer items-center gap-1.5 text-[11.5px] font-medium text-body"><input type="checkbox" checked={p.crit} onChange={(e) => patch((x) => { x.tree[ci].params[pi].crit = e.target.checked; })} />Critical</label>
                      <label className="flex cursor-pointer items-center gap-1.5 text-[11.5px] font-medium text-body"><input type="checkbox" checked={p.ztp} onChange={(e) => patch((x) => { x.tree[ci].params[pi].ztp = e.target.checked; })} />ZTP</label>
                      <span className="text-[11px] font-semibold text-faint">weight</span>
                      <WInput value={p.w} onChange={(v) => patch((x) => { x.tree[ci].params[pi].w = v; })} />
                      {p.cps.length > 0 && <WChip value={cpSum} />}
                      <button onClick={() => patch((x) => { x.tree[ci].params.splice(pi, 1); })} className="grid size-7 place-items-center rounded-lg border border-border text-red-fg hover:bg-red-bg" title="Remove parameter"><Icon name="delete" size={16} /></button>
                    </div>
                    <div className="border-t border-divider bg-[#fcfcfd] p-2.5">
                      {p.cps.map((cp, ki) => (
                        <div key={ki} className="mb-1.5 flex flex-wrap items-center gap-2 rounded-lg bg-white px-2.5 py-2 ring-1 ring-border last:mb-0">
                          <Icon name="fact_check" size={16} className="text-[#7168a5]" />
                          <span className="text-[12.5px] font-medium text-title">{cp.det}</span>
                          <DetectorTypeChip ty={cp.ty} />
                          <div className="flex-1" />
                          <button onClick={() => setNaEdit({ ci, pi, ki })} className={clsx("inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold", cp.na ? "bg-purple-bg text-purple-fg" : "border border-border text-body")}><Icon name="rule" size={13} />{cp.na ? "n/a rule set" : "n/a rule"}</button>
                          <span className="text-[11px] font-semibold text-faint">weight</span>
                          <WInput value={cp.w} onChange={(v) => patch((x) => { x.tree[ci].params[pi].cps[ki].w = v; })} />
                          <button onClick={() => patch((x) => { x.tree[ci].params[pi].cps.splice(ki, 1); })} className="grid size-6 place-items-center rounded-md text-faint hover:text-red-fg" title="Remove checkpoint"><Icon name="close" size={14} /></button>
                        </div>
                      ))}
                      <button onClick={() => setPicker({ ci, pi })} className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-secondary px-3 py-1.5 text-[12px] font-semibold text-table-purple hover:bg-wash"><Icon name="add" size={15} />Add checkpoint from Detector Library</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
      <button onClick={() => patch((x) => { x.tree.push({ n: "New category", w: 0, params: [] }); })} className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-secondary px-4 py-2.5 text-[13px] font-semibold text-table-purple hover:bg-wash"><Icon name="add" size={16} />Add category</button>

      {/* detector picker */}
      {picker && (
        <DetectorPicker
          scopeCh={tpl.ch}
          scopeAc={tpl.actor}
          onClose={() => setPicker(null)}
          onAdd={(det, ty) => { patch((x) => { x.tree[picker.ci].params[picker.pi].cps.push({ det, ty, w: 0, na: "" }); }); setPicker(null); toast(`Added ${det} — set its weight`, "add"); }}
        />
      )}

      {/* n/a rule editor */}
      {naEdit && (() => {
        const cp = tpl.tree[naEdit.ci].params[naEdit.pi].cps[naEdit.ki];
        return (
          <NaRuleModal
            det={cp.det}
            initial={cp.na}
            onClose={() => setNaEdit(null)}
            onSave={(v) => { patch((x) => { x.tree[naEdit.ci].params[naEdit.pi].cps[naEdit.ki].na = v; }); setNaEdit(null); }}
          />
        );
      })()}

      {/* save dialog */}
      {saveOpen && <SaveDialog tpl={tpl} onClose={() => setSaveOpen(false)} onSaved={(msg) => { setSaveOpen(false); toast(msg, "save"); onBack(); }} />}
    </>
  );
}

function DetectorPicker({ scopeCh, scopeAc, onClose, onAdd }: { scopeCh: string[]; scopeAc: string[]; onClose: () => void; onAdd: (det: string, ty: "instr" | "rule") => void }) {
  const [q, setQ] = useState("");
  const rows = DETECTORS.filter((d) => {
    if (q && !(d.name.toLowerCase().includes(q) || d.tags.join().toLowerCase().includes(q))) return false;
    return d.ch.some((x) => scopeCh.includes(x)) && d.actor.some((x) => scopeAc.includes(x));
  });
  return (
    <Modal title={<><Icon name="fact_check" size={18} />Add checkpoint from library</>} onClose={onClose} maxWidth={580}
      footer={<button onClick={onClose} className="inline-flex h-[34px] items-center rounded-lg border border-border bg-white px-3 text-xs font-bold text-navy hover:bg-muted">Close</button>}>
      <Hint>Checkpoints are always picked from the Detector Library — never authored here. Showing detectors in this template&apos;s scope.</Hint>
      <div className="my-3 flex h-10 items-center gap-2 rounded-[10px] border border-navy/10 bg-white px-3 text-muted-fg">
        <Icon name="search" size={19} />
        <input value={q} onChange={(e) => setQ(e.target.value.toLowerCase())} placeholder="Search detectors…" className="flex-1 border-none bg-transparent text-[13px] outline-none placeholder:text-placeholder" />
      </div>
      <div className="max-h-[360px] overflow-y-auto">
        {rows.length === 0 && <div className="py-4 text-center text-[13px] text-faint">No detectors match this template&apos;s scope.</div>}
        {rows.map((d) => (
          <div key={d.id} className="flex items-center gap-2 border-b border-divider py-2.5 last:border-none">
            <div className="flex-1">
              <div className="text-[13px] font-semibold text-title">{d.name} {d.ver}</div>
              <div className="mt-0.5 text-[11px] text-body">{d.tags.join(" · ")} · {d.ch.join("/")} · {d.actor.map((a) => (a === "bot" ? "bot" : "agent")).join("/")}</div>
            </div>
            <DetectorTypeChip ty={d.type} />
            {d.orr >= OVERRIDE_THRESHOLD && <span className="rounded bg-red-bg px-1.5 py-0.5 text-[11px] font-semibold text-red-fg">{d.orr}%</span>}
            <button onClick={() => onAdd(`${d.name} ${d.ver}`, d.type)} className="inline-flex h-[30px] items-center gap-1 rounded-lg bg-navy px-2.5 text-xs font-bold text-white hover:bg-navy-hover"><Icon name="add" size={15} />Add</button>
          </div>
        ))}
      </div>
    </Modal>
  );
}

function NaRuleModal({ det, initial, onClose, onSave }: { det: string; initial: string; onClose: () => void; onSave: (v: string) => void }) {
  const [val, setVal] = useState(initial);
  return (
    <Modal title="Not-applicable rule" onClose={onClose}
      footer={<>
        <button onClick={onClose} className="inline-flex h-[34px] items-center rounded-lg border border-border bg-white px-3 text-xs font-bold text-navy hover:bg-muted">Cancel</button>
        <button onClick={() => onSave(val.trim())} className="inline-flex h-[34px] items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover"><Icon name="check" size={16} />Save rule</button>
      </>}>
      <div className="mb-3 text-[13px] font-semibold text-title">{det}</div>
      <Field label="n/a condition">
        <textarea rows={3} value={val} onChange={(e) => setVal(e.target.value)} placeholder="When does this checkpoint not apply? (excluded from the parameter denominator)" className="w-full resize-y rounded-lg border border-border bg-white px-2.5 py-2 text-[13px] outline-none" />
      </Field>
      <Hint>When true, this checkpoint is excluded from the denominator — not counted as a fail.</Hint>
    </Modal>
  );
}

function SaveDialog({ tpl, onClose, onSaved }: { tpl: Template; onClose: () => void; onSaved: (msg: string) => void }) {
  const valid = templateValid(tpl);
  const [choice, setChoice] = useState<"future" | "historical">("future");
  const nextVer = "v" + ((parseInt(tpl.ver.replace(/\D/g, ""), 10) || 1) + 1);
  const opts: [typeof choice, string, string][] = [
    ["future", "Apply to future evaluations only", "New evaluations use this version. Existing scores are left untouched. (Default)"],
    ["historical", "Re-evaluate historical", "Runs an explicit job — est. ~128,000 interactions · ~3.5 hrs · additional compute cost."],
  ];
  return (
    <Modal title={`Save template — ${nextVer}`} onClose={onClose} maxWidth={520}
      footer={<>
        <button onClick={onClose} className="inline-flex h-[34px] items-center rounded-lg border border-border bg-white px-3 text-xs font-bold text-navy hover:bg-muted">Cancel</button>
        <button onClick={() => onSaved(choice === "historical" ? `Saved ${nextVer} · re-evaluation job queued (prototype)` : `Saved ${nextVer} · applies to future evaluations`)} className="inline-flex h-[34px] items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover"><Icon name="check" size={16} />Save {nextVer}</button>
      </>}>
      {valid ? (
        <Hint icon="check_circle" className="border-green-bd bg-green-bg text-green-fg">All weights total 100% at every level.</Hint>
      ) : (
        <Hint icon="error" tone="red">Some levels don&apos;t total 100% — fix the red weight chips before this scores correctly.</Hint>
      )}
      <div className="mt-3 flex items-center gap-2 rounded-lg border border-border bg-[#fbfbfd] px-3 py-2 text-[12.5px] text-body">
        <Icon name="flag" size={15} className="text-table-purple" />Pass mark <b className="text-title">{tpl.passMark ?? 80}%</b> — below this an interaction is marked Fail.
      </div>
      <div className="mb-2 mt-4 text-[11px] font-bold uppercase tracking-[0.06em] text-faint">Versioning</div>
      {opts.map(([val, title, desc]) => (
        <label key={val} onClick={() => setChoice(val)} className={clsx("mb-2 flex cursor-pointer gap-3 rounded-xl border p-3", choice === val ? "border-primary bg-purple-bg/40" : "border-border")}>
          <span className={clsx("mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border-2", choice === val ? "border-primary" : "border-border")}>{choice === val && <span className="size-2 rounded-full bg-primary" />}</span>
          <div><div className="text-[13px] font-semibold text-title">{title}</div><div className="mt-0.5 text-xs text-body">{desc}</div></div>
        </label>
      ))}
    </Modal>
  );
}
