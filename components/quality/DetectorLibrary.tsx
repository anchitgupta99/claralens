"use client";

import { useEffect, useRef, useState } from "react";
import { clsx } from "@/lib/clsx";
import { Icon } from "@/components/ui/Icon";
import { TableCard, Th, Td } from "@/components/ui/blocks";
import { useToast } from "@/components/ui/Toast";
import { DetectorTypeChip, ScopeBadges, StateChip, HealthChips } from "@/components/quality/bits";
import { DetectorDrawer } from "@/components/quality/DetectorDrawer";
import { Playground } from "@/components/quality/Playground";
import { ImportWizard } from "@/components/quality/ImportWizard";
import { DETECTORS, DETECTOR_TOTAL, OVERRIDE_THRESHOLD, detectorHealth, blankDetector, type Detector, type HealthFlag } from "@/lib/data/detectors";
import { CURRENT_USER } from "@/lib/data/nav";
import type { DetectorType } from "@/lib/types";

interface Filter {
  q: string;
  type: DetectorType | null;
  assigned: boolean | null;
  health: HealthFlag | null;
}

type Pill = [string, string, keyof Filter, DetectorType | boolean | HealthFlag];

const FILTER_GROUPS: [string, Pill[]][] = [
  ["Type", [
    ["AI", "auto_awesome", "type", "instr"],
    ["Rule", "functions", "type", "rule"],
  ]],
  ["Assignment", [
    ["Checkpoints", "fact_check", "assigned", true],
    ["Moments", "visibility", "assigned", false],
  ]],
  ["Health", [
    ["Unreliable", "gpp_maybe", "health", "unreliable"],
    ["Stale", "hourglass_bottom", "health", "stale"],
    ["Unused", "block", "health", "unused"],
  ]],
];

const EMPTY_FILTER: Filter = { q: "", type: null, assigned: null, health: null };

export function DetectorLibrary() {
  const toast = useToast();
  const [filter, setFilter] = useState<Filter>(EMPTY_FILTER);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [openDet, setOpenDet] = useState<Detector | null>(null);
  const [newDet, setNewDet] = useState<Detector | null>(null);
  const [pgDet, setPgDet] = useState<Detector | null>(null);
  const [showImport, setShowImport] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showFilters) return;
    function onDoc(e: MouseEvent) {
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) setShowFilters(false);
    }
    document.addEventListener("click", onDoc);
    return () => document.removeEventListener("click", onDoc);
  }, [showFilters]);

  const rows = DETECTORS.filter((d) => {
    const hp = detectorHealth(d);
    if (filter.type && d.type !== filter.type) return false;
    if (filter.assigned !== null && d.assigned !== filter.assigned) return false;
    if (filter.health && !hp.includes(filter.health)) return false;
    if (filter.q && !(d.name + d.id + d.owner + d.tags.join()).toLowerCase().includes(filter.q)) return false;
    return true;
  });

  const togglePill = (key: keyof Filter, val: DetectorType | boolean | HealthFlag) =>
    setFilter((f) => ({ ...f, [key]: f[key] === val ? null : val }));

  const toggleSel = (id: string) =>
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id); else n.add(id);
      return n;
    });

  const allChecked = rows.length > 0 && rows.every((d) => selected.has(d.id));
  const n = selected.size;
  const activeCount = (filter.type ? 1 : 0) + (filter.assigned !== null ? 1 : 0) + (filter.health ? 1 : 0);

  return (
    <>
      {/* filter bar */}
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <div className="flex h-10 w-full max-w-[280px] items-center gap-2 rounded-[10px] border border-navy/10 bg-white px-3 text-muted-fg">
          <Icon name="search" size={19} />
          <input value={filter.q} onChange={(e) => setFilter((f) => ({ ...f, q: e.target.value.toLowerCase() }))} placeholder="Search detectors, owners, tags…" className="flex-1 border-none bg-transparent text-[13px] text-fg outline-none placeholder:text-placeholder" />
        </div>
        <div className="flex-1" />
        <button onClick={() => setShowImport(true)} className="inline-flex h-[34px] items-center gap-1.5 rounded-lg border border-border bg-white px-3 text-xs font-bold text-navy hover:bg-muted"><Icon name="upload" size={16} />Import detectors</button>
        <button onClick={() => setNewDet(blankDetector(CURRENT_USER.name))} className="inline-flex h-[34px] items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover"><Icon name="add" size={16} />New detector</button>

        {/* more filters */}
        <div className="relative" ref={filterRef}>
          <button
            onClick={() => setShowFilters((o) => !o)}
            className={clsx(
              "inline-flex h-[34px] items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition-colors",
              showFilters ? "bg-navy text-white" : "border border-border bg-white text-navy hover:bg-muted",
            )}
          >
            <Icon name="tune" size={16} />
            More filters
            {activeCount > 0 && (
              <span className={clsx("grid size-[18px] place-items-center rounded-full text-[10px] font-bold", showFilters ? "bg-white text-navy" : "bg-navy text-white")}>
                {activeCount}
              </span>
            )}
          </button>

          {showFilters && (
            <div className="absolute right-0 z-40 mt-2 w-[280px] rounded-2xl border border-border bg-white p-4 text-left shadow-pop">
              {FILTER_GROUPS.map(([group, pills]) => (
                <div key={group} className="mb-3 last:mb-0">
                  <div className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.04em] text-body">{group}</div>
                  <div className="flex flex-wrap gap-1.5">
                    {pills.map(([label, icon, key, val]) => {
                      const active = filter[key] === val;
                      return (
                        <button key={label} onClick={() => togglePill(key, val)} className={clsx("inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12.5px] font-semibold", active ? "border-transparent bg-sb-active-bg text-sb-active-text" : "border-border bg-white text-body hover:bg-muted")}>
                          <Icon name={icon} size={15} filled={active} />{label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
              <div className="mt-3 flex items-center justify-between border-t border-divider pt-3">
                <button onClick={() => setFilter(EMPTY_FILTER)} className="text-[13px] font-medium text-primary hover:underline">Clear all</button>
                <button onClick={() => setShowFilters(false)} className="inline-flex h-[34px] items-center rounded-[10px] bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover">Done</button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* bulk bar */}
      {n > 0 && (
        <div className="mb-3 flex items-center gap-3 rounded-xl border border-purple-bd bg-purple-bg px-4 py-2.5 text-[13px]">
          <span className="text-purple-fg"><b>{n}</b> selected</span>
          <button onClick={() => { toast(`Enabled ${n} detector${n > 1 ? "s" : ""} (prototype)`, "check_circle"); setSelected(new Set()); }} className="inline-flex items-center gap-1 text-xs font-bold text-navy hover:underline"><Icon name="check_circle" size={15} />Enable</button>
          <button onClick={() => { toast(`Disabled ${n} detector${n > 1 ? "s" : ""} (prototype)`, "do_not_disturb_on"); setSelected(new Set()); }} className="inline-flex items-center gap-1 text-xs font-bold text-navy hover:underline"><Icon name="do_not_disturb_on" size={15} />Disable</button>
          <button onClick={() => toast("Bulk tag (prototype)", "sell")} className="inline-flex items-center gap-1 text-xs font-bold text-navy hover:underline"><Icon name="sell" size={15} />Tag</button>
          <button onClick={() => setSelected(new Set())} className="ml-auto text-xs font-semibold text-faint hover:underline">Clear selection</button>
        </div>
      )}

      <TableCard foot={<span>Showing <b>{rows.length}</b> of {DETECTOR_TOTAL} detectors</span>}>
        <table className="w-full border-collapse text-left">
          <thead>
            <tr>
              <Th className="w-9"><input type="checkbox" checked={allChecked} onChange={(e) => setSelected(e.target.checked ? new Set(rows.map((d) => d.id)) : new Set())} /></Th>
              {["Detector", "Scope", "Used in", "Fires (30d)", "Override", "Last fired", "State", "Health"].map((h) => <Th key={h}>{h}</Th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((d) => {
              const hp = detectorHealth(d);
              return (
                <tr key={d.id} onClick={() => setOpenDet(d)} className="cursor-pointer last:[&>td]:border-b-0 hover:bg-purple-bg">
                  <Td><input type="checkbox" checked={selected.has(d.id)} onClick={(e) => e.stopPropagation()} onChange={() => toggleSel(d.id)} /></Td>
                  <Td>
                    <div className="font-semibold text-title">{d.name} <span className="font-mono font-medium text-faint">{d.ver}</span></div>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      <DetectorTypeChip ty={d.type} />
                      <span className={clsx("rounded-[6px] px-1.5 py-0.5 text-[11px] font-semibold", d.assigned ? "bg-[#eef7f0] text-[#1a8a4d]" : "bg-purple-bg text-purple-fg")}>{d.assigned ? "Checkpoint" : "Moment"}</span>
                    </div>
                  </Td>
                  <Td><ScopeBadges ch={d.ch} actor={d.actor} /></Td>
                  <Td className="font-semibold text-title">{d.usedIn || <span className="text-placeholder">0</span>}</Td>
                  <Td className="font-mono text-body">{d.fires.toLocaleString()}</Td>
                  <Td>{d.orr >= OVERRIDE_THRESHOLD ? <span className="rounded-md bg-red-bg px-1.5 py-0.5 text-[12.5px] font-semibold text-red-fg">{d.orr}%</span> : <span className="text-[12.5px] text-body">{d.orr}%</span>}</Td>
                  <Td className="whitespace-nowrap text-xs text-body">{d.last}</Td>
                  <Td><StateChip state={d.state} /></Td>
                  <Td><HealthChips flags={hp} /></Td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </TableCard>

      {openDet && <DetectorDrawer detector={openDet} onClose={() => setOpenDet(null)} onPlayground={(d) => { setOpenDet(null); setPgDet(d); }} />}
      {newDet && <DetectorDrawer detector={newDet} isNew onClose={() => setNewDet(null)} onPlayground={(d) => { setNewDet(null); setPgDet(d); }} />}
      {pgDet && <Playground detector={pgDet} onClose={() => setPgDet(null)} />}
      {showImport && <ImportWizard onClose={() => setShowImport(false)} />}
    </>
  );
}
