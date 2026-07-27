"use client";

import { useState } from "react";
import { clsx } from "@/lib/clsx";
import { Icon } from "@/components/ui/Icon";
import { Drawer, Modal, Field, Select, TextInput } from "@/components/ui/Modal";
import { Hint } from "@/components/ui/blocks";
import { useToast } from "@/components/ui/Toast";
import { DetectorTypeChip, HealthChips } from "@/components/quality/bits";
import { detectorHealth, OVERRIDE_THRESHOLD, type Detector } from "@/lib/data/detectors";
import type { Channel } from "@/lib/types";

const CONDS: [keyof Pick<Detector, "pass" | "fail" | "na">, string, string, "green" | "red" | "muted"][] = [
  ["pass", "Pass", "check_circle", "green"],
  ["fail", "Fail", "cancel", "red"],
  ["na", "Not applicable", "remove_circle", "muted"],
];

export function DetectorDrawer({
  detector,
  onClose,
  onPlayground,
  isNew = false,
}: {
  detector: Detector;
  onClose: () => void;
  onPlayground: (d: Detector) => void;
  isNew?: boolean;
}) {
  const toast = useToast();
  // ephemeral working copy
  const [d, setD] = useState<Detector>(() => JSON.parse(JSON.stringify(detector)));
  const [promote, setPromote] = useState(false);
  const health = detectorHealth(d);

  const patch = (fn: (draft: Detector) => void) =>
    setD((prev) => {
      const next: Detector = JSON.parse(JSON.stringify(prev));
      fn(next);
      return next;
    });

  const toggleArr = <T,>(arr: T[], v: T) =>
    arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];

  return (
    <Drawer onClose={onClose} width={580}>
      {/* head */}
      <div className="flex items-start justify-between gap-3 border-b border-divider px-5 py-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-base font-bold text-navy">{isNew ? "New detector" : d.name}</span>
            {isNew ? (
              <span className="rounded-[6px] bg-neutral-bg px-1.5 py-0.5 text-[11px] font-semibold text-neutral-fg">Draft</span>
            ) : (
              <span className="font-mono text-faint">{d.ver}</span>
            )}
            <DetectorTypeChip ty={d.type} />
            <span className={clsx("rounded-[6px] px-1.5 py-0.5 text-[11px] font-semibold", d.assigned ? "bg-[#eef7f0] text-[#1a8a4d]" : "bg-purple-bg text-purple-fg")}>
              {d.assigned ? "Checkpoint" : "Moment"}
            </span>
          </div>
          <div className="mt-1 text-xs text-body">{isNew ? `owner ${d.owner}` : `${d.id} · owner ${d.owner}`}</div>
        </div>
        <button onClick={onClose} className="grid size-8 place-items-center rounded-lg text-faint hover:bg-muted"><Icon name="close" size={18} /></button>
      </div>

      {/* stats — meaningless for a detector that has never run */}
      {!isNew && (
        <div className="grid grid-cols-4 gap-px border-b border-divider bg-divider">
          {[
            ["Used in", `${d.usedIn} template${d.usedIn === 1 ? "" : "s"}`, false],
            ["Fires (30d)", d.fires.toLocaleString(), false],
            ["Override rate", `${d.orr}%`, d.orr >= OVERRIDE_THRESHOLD],
            ["Last fired", d.last, false],
          ].map(([k, v, red]) => (
            <div key={k as string} className="bg-white px-3 py-2.5">
              <div className="text-[10.5px] font-semibold uppercase tracking-[0.04em] text-faint">{k}</div>
              <div className={clsx("mt-0.5 text-[13px] font-bold", red ? "text-red-fg" : "text-title")}>{v}</div>
            </div>
          ))}
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-5 py-4">
        {isNew && (
          <div className="mb-3">
            <div className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.04em] text-body">Name</div>
            <TextInput autoFocus value={d.name} onChange={(e) => patch((x) => { x.name = e.target.value; })} placeholder="e.g. Callback-promise" />
          </div>
        )}
        {!isNew && health.length > 0 && <div className="mb-3"><HealthChips flags={health} /></div>}
        {!isNew && d.overlaps && <Hint icon="join_inner" className="mb-3">Candidate duplicate of <b>{d.overlaps}</b> — review before assigning both.</Hint>}

        <SectionLabel>Conditions — all three required</SectionLabel>
        {CONDS.map(([key, label, icon, tone]) => {
          const c = d[key];
          return (
            <div key={key} className={clsx("mb-3 rounded-xl border p-3", tone === "green" ? "border-green-bd bg-green-bg/40" : tone === "red" ? "border-red-bd bg-red-bg/40" : "border-border bg-muted/40")}>
              <div className="mb-2 flex items-center gap-2">
                <span className={clsx("inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold", tone === "green" ? "bg-green-bg text-green-fg" : tone === "red" ? "bg-red-bg text-red-fg" : "bg-neutral-bg text-neutral-fg")}>
                  <Icon name={icon} size={13} />{label}
                </span>
                {key === "na" && <span className="text-[11px] text-faint">excluded from denominator</span>}
              </div>
              <textarea
                rows={2}
                defaultValue={c.def}
                onChange={(e) => patch((x) => { x[key].def = e.target.value; })}
                placeholder={`When is this "${label}"?`}
                className="w-full resize-y rounded-lg border border-border bg-white px-2.5 py-1.5 text-[13px] text-fg outline-none"
              />
              <div className="mb-1 mt-2 text-[11px] font-semibold uppercase tracking-[0.04em] text-faint">Sample phrases</div>
              <div className="flex flex-wrap items-center gap-1.5">
                {c.ph.map((p, i) => (
                  <span key={i} className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-1 text-[11.5px] text-title ring-1 ring-border">
                    {p}
                    <button onClick={() => patch((x) => { x[key].ph.splice(i, 1); })} className="text-faint hover:text-red-fg"><Icon name="close" size={12} /></button>
                  </span>
                ))}
                <input
                  placeholder="add phrase + Enter"
                  onKeyDown={(e) => {
                    const v = (e.target as HTMLInputElement).value.trim();
                    if (e.key === "Enter" && v) { patch((x) => { x[key].ph.push(v); }); (e.target as HTMLInputElement).value = ""; }
                  }}
                  className="min-w-[140px] flex-1 rounded-md border border-dashed border-border bg-transparent px-2 py-1 text-[11.5px] outline-none placeholder:text-placeholder"
                />
              </div>
            </div>
          );
        })}

        <SectionLabel>Type &amp; scope</SectionLabel>
        <div className="mb-3">
          <div className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.04em] text-body">Detector type</div>
          <div className="inline-flex overflow-hidden rounded-lg border border-border">
            {(["instr", "rule"] as const).map((t) => (
              <button key={t} onClick={() => patch((x) => { x.type = t; })} className={clsx("px-3 py-1.5 text-xs font-semibold", d.type === t ? "bg-navy text-white" : "bg-white text-body")}>{t === "instr" ? "AI (instructional)" : "Rule"}</button>
            ))}
          </div>
        </div>
        <ToggleRow label="Channels" items={[["voice", "Voice"], ["sms", "SMS"], ["whatsapp", "WhatsApp"], ["email", "Email"]]} active={d.ch} onToggle={(v) => patch((x) => { x.ch = toggleArr(x.ch, v as Channel); })} />
        <ToggleRow label="Actors" items={[["human", "Agent"], ["bot", "Bot"]]} active={d.actor} onToggle={(v) => patch((x) => { x.actor = toggleArr(x.actor, v as "human" | "bot"); })} />

        {isNew ? (
          <Hint icon="visibility">Starts observing as a <b>Moment</b> — promote it to a scored checkpoint once you trust the fire rate.</Hint>
        ) : (
          <>
            <SectionLabel>Version history</SectionLabel>
            <div className="mb-3">
              {d.history.map(([v, note, who], i) => (
                <div key={i} className="flex gap-3 border-b border-divider py-2 last:border-none">
                  <span className="font-mono text-xs font-bold text-table-purple">{v}</span>
                  <div><div className="text-[12.5px] text-title">{note}</div><div className="text-[11px] text-faint">{who}</div></div>
                </div>
              ))}
            </div>
            <Hint>Editing conditions or scope creates a <b>new version</b>. Existing evaluations keep the version they were pinned to.</Hint>
          </>
        )}
      </div>

      {/* footer */}
      <div className="flex flex-wrap items-center gap-2 border-t border-divider px-5 py-3.5">
        <button onClick={() => onPlayground(d)} className="inline-flex h-[34px] items-center gap-1.5 rounded-lg border border-border bg-white px-3 text-xs font-bold text-navy hover:bg-muted"><Icon name="science" size={16} />Run in Playground</button>
        {!isNew && !d.assigned && <button onClick={() => setPromote(true)} className="inline-flex h-[34px] items-center gap-1.5 rounded-lg border border-border bg-white px-3 text-xs font-bold text-navy hover:bg-muted"><Icon name="arrow_upward" size={16} />Promote to template</button>}
        {!isNew && (
          <button
            onClick={() => d.assigned ? toast(`Delete blocked — assigned to ${d.usedIn} template${d.usedIn > 1 ? "s" : ""}. Disable instead.`, "lock") : (toast("Detector deleted (prototype)", "delete"), onClose())}
            className={clsx("inline-flex h-[34px] items-center gap-1.5 rounded-lg border border-border bg-white px-3 text-xs font-bold hover:bg-muted", d.assigned ? "cursor-not-allowed text-faint opacity-60" : "text-red-fg")}
          ><Icon name="delete" size={16} />Delete</button>
        )}
        <div className="flex-1" />
        <button onClick={onClose} className="inline-flex h-[34px] items-center rounded-lg border border-border bg-white px-3 text-xs font-bold text-navy hover:bg-muted">Cancel</button>
        {isNew ? (
          <button
            onClick={() => { if (!d.name.trim()) return; onClose(); toast(`"${d.name.trim()}" saved as a Moment (prototype)`, "visibility"); }}
            disabled={!d.name.trim()}
            className={clsx("inline-flex h-[34px] items-center gap-1.5 rounded-lg px-3 text-xs font-bold text-white", d.name.trim() ? "bg-navy hover:bg-navy-hover" : "cursor-not-allowed bg-navy/40")}
          ><Icon name="visibility" size={16} />Save as Moment</button>
        ) : (
          <button onClick={() => { onClose(); toast(`Saved ${d.name} as a new version (prototype)`, "check"); }} className="inline-flex h-[34px] items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover"><Icon name="check" size={16} />Save</button>
        )}
      </div>

      {promote && (
        <Modal title={`Promote "${d.name}" to a template`} onClose={() => setPromote(false)}
          footer={<>
            <button onClick={() => setPromote(false)} className="inline-flex h-[34px] items-center rounded-lg border border-border bg-white px-3 text-xs font-bold text-navy hover:bg-muted">Cancel</button>
            <button onClick={() => { setPromote(false); toast(`"${d.name}" promoted into a template (prototype)`, "arrow_upward"); }} className="inline-flex h-[34px] items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover"><Icon name="check" size={16} />Promote</button>
          </>}>
          <Hint icon="arrow_upward" className="mb-3.5">This Moment becomes a scored <b>Checkpoint</b> — the safe &quot;detect first, score later&quot; path.</Hint>
          <Field label="Template"><Select options={["Collections v4", "Outbound Sales v2", "Support v3", "Support Bot v3"]} /></Field>
          <Field label="Category"><Select options={["Compliance", "Effectiveness", "Experience"]} /></Field>
          <Field label="Parameter"><TextInput defaultValue={d.tags[0] ? `${d.tags[0]} checks` : "New parameter"} /></Field>
          <Field label="Checkpoint weight (%)"><TextInput type="number" defaultValue={10} /></Field>
        </Modal>
      )}
    </Drawer>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <div className="mb-2 mt-4 text-[11px] font-bold uppercase tracking-[0.06em] text-faint first:mt-0">{children}</div>;
}

function ToggleRow({ label, items, active, onToggle }: { label: string; items: [string, string][]; active: string[]; onToggle: (v: string) => void }) {
  return (
    <div className="mb-3">
      <div className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.04em] text-body">{label}</div>
      <div className="flex flex-wrap gap-2">
        {items.map(([v, l]) => (
          <button key={v} onClick={() => onToggle(v)} className={clsx("rounded-lg border px-3 py-1.5 text-[13px] font-semibold", active.includes(v) ? "border-transparent bg-sb-active-bg text-sb-active-text" : "border-border bg-white text-body")}>{l}</button>
        ))}
      </div>
    </div>
  );
}
