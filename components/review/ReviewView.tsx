"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PageHead } from "@/components/ui/PageHead";
import { Chip } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";
import { AreaChart } from "@/components/ui/AreaChart";
import { SubTabs, type TabDef } from "@/components/ui/SubTabs";
import { Hint, TableCard, Th, Td } from "@/components/ui/blocks";
import { useToast } from "@/components/ui/Toast";
import { gradeColor, type ChipTone } from "@/lib/format";
import { SAMPLING, REBUTTALS, type Sla } from "@/lib/data/review";
import { CALIBRATION } from "@/lib/data/calibration";

const SLA_META: Record<Sla, [ChipTone, string]> = {
  "on-track": ["green", "On track"],
  "due-soon": ["amber", "Due soon"],
  breached: ["red", "SLA breached"],
};

function TypeChip({ ty }: { ty: "instr" | "rule" }) {
  return ty === "instr" ? (
    <span className="inline-flex items-center gap-1 rounded-[6px] bg-purple-bg px-1.5 py-0.5 text-[11px] font-semibold text-purple-fg">
      ✦ AI
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-[6px] bg-blue-bg px-1.5 py-0.5 text-[11px] font-semibold text-blue-fg">
      ⚙ Rule
    </span>
  );
}

export function ReviewView() {
  const [tab, setTab] = useState("calibration");
  const openRebuttals = REBUTTALS.filter((r) => r.status === "open").length;

  const tabs: TabDef[] = [
    { id: "sampling", label: "Sampling queue", icon: "playlist_add_check", count: SAMPLING.length },
    { id: "rebuttals", label: "Rebuttals", icon: "campaign", count: openRebuttals },
    { id: "calibration", label: "Calibration", icon: "balance" },
  ];

  return (
    <>
      <PageHead
        title="Review"
        sub="Task queues and the calibration loop — the QA of the QA"
      />
      <SubTabs tabs={tabs} active={tab} onChange={setTab} />
      {tab === "sampling" && <Sampling />}
      {tab === "rebuttals" && <Rebuttals />}
      {tab === "calibration" && <Calibration />}
    </>
  );
}

function Sampling() {
  const router = useRouter();
  return (
    <>
      <Hint icon="playlist_add_check" className="mb-3.5">
        Auto-populated from sampling rules (a % of passes and fails, plus 100% of
        ZTP). Open a row to review in <b>audit mode</b>.
      </Hint>
      <TableCard foot={<span><b>{SAMPLING.length}</b> in the sampling queue</span>}>
        <table className="w-full border-collapse text-left">
          <thead>
            <tr>
              {["ID", "Agent", "Customer", "Score", "Source rule", "Assigned to", "Age", "SLA", ""].map((h, i) => (
                <Th key={i}>{h}</Th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SAMPLING.map((s) => {
              const sla = SLA_META[s.sla];
              return (
                <tr
                  key={s.id}
                  onClick={() => router.push(`/interactions/${s.id}`)}
                  className="cursor-pointer transition-colors last:[&>td]:border-b-0 hover:bg-purple-bg"
                >
                  <Td className="whitespace-nowrap font-mono text-[13px] text-title">
                    {s.id}
                    {s.ztp && <Icon name="gpp_bad" size={14} className="ml-1 align-[-2px] text-red-fg" />}
                  </Td>
                  <Td><b className="text-[13px] font-semibold text-title">{s.agent}</b></Td>
                  <Td className="text-[12.5px] text-title">{s.customer}</Td>
                  <Td>
                    <div className="flex items-center gap-2">
                      <span className="size-2 rounded-full" style={{ background: gradeColor(s.grade) }} />
                      <span className="text-[15px] font-bold text-title">{s.score}</span>
                      <span className="text-[11px] text-faint">{s.grade}</span>
                    </div>
                  </Td>
                  <Td><Chip className="font-medium">{s.rule}</Chip></Td>
                  <Td className="text-[12.5px] text-title">{s.assignedTo}</Td>
                  <Td className="font-mono text-xs text-body">{s.age}</Td>
                  <Td><Chip tone={sla[0]}>{sla[1]}</Chip></Td>
                  <Td>
                    <button
                      onClick={(e) => { e.stopPropagation(); router.push(`/interactions/${s.id}`); }}
                      className="inline-flex h-[30px] items-center gap-1.5 rounded-lg border border-border bg-white px-3 text-xs font-bold text-navy hover:bg-muted"
                    >
                      <Icon name="gavel" size={16} />
                      Audit
                    </button>
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </TableCard>
    </>
  );
}

function Rebuttals() {
  const router = useRouter();
  const toast = useToast();
  const [ignored, setIgnored] = useState<Set<string>>(new Set());
  const rows = REBUTTALS.filter((r) => r.status === "open" && !ignored.has(r.id));

  return (
    <>
      <Hint icon="campaign" className="mb-3.5">
        Agent disputes arrive from the agent portal (API) or team-lead entry.
        Every action writes to the interaction&apos;s <b>Trail</b>.
      </Hint>
      <TableCard foot={<span><b>{rows.length}</b> open rebuttals</span>}>
        <table className="w-full border-collapse text-left">
          <thead>
            <tr>
              {["Agent", "Campaign", "Disputed parameter(s)", "Reason", "Orig. score", "Entry", "Submitted", ""].map((h, i) => (
                <Th key={i}>{h}</Th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="last:[&>td]:border-b-0">
                <Td>
                  <b className="text-[13px] font-semibold text-title">{r.agent}</b>
                  <span className="block font-mono text-[11px] text-faint">{r.id}</span>
                </Td>
                <Td className="text-[12.5px] text-title">{r.campaign}</Td>
                <Td>
                  <div className="flex flex-wrap gap-1">
                    {r.disputed.map((p) => (
                      <Chip key={p} tone="purple">{p}</Chip>
                    ))}
                  </div>
                </Td>
                <Td className="max-w-[240px] text-[12.5px] text-body">{r.reason}</Td>
                <Td className="font-mono font-bold text-title">{r.originalScore}</Td>
                <Td className="text-[11.5px] text-body">{r.entry}</Td>
                <Td className="whitespace-nowrap text-xs text-body">{r.submitted}</Td>
                <Td className="whitespace-nowrap">
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => { setIgnored((s) => new Set(s).add(r.id)); toast(`Rebuttal on ${r.id} ignored (prototype)`, "do_not_disturb_on"); }}
                      className="inline-flex h-[30px] items-center gap-1 rounded-lg border border-border bg-white px-2.5 text-xs font-bold text-navy hover:bg-muted"
                    >
                      <Icon name="do_not_disturb_on" size={15} />
                      Ignore
                    </button>
                    <button
                      onClick={() => router.push(`/interactions/${r.id}`)}
                      className="inline-flex h-[30px] items-center gap-1 rounded-lg bg-navy px-2.5 text-xs font-bold text-white hover:bg-navy-hover"
                    >
                      <Icon name="gavel" size={15} />
                      Re-audit
                    </button>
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

function Calibration() {
  const toast = useToast();
  return (
    <>
      <Hint icon="balance" className="mb-3.5">
        Calibration is <b>detector-level</b>, not just auditor-level — where
        override exhaust becomes visible value and the flywheel gets legible.
      </Hint>

      <TableCard
        title="Detector calibration — override drivers"
        action={<span className="text-[11px] font-semibold text-faint">sorted by overrides</span>}
      >
        <table className="w-full border-collapse text-left">
          <thead>
            <tr>
              <Th>Detector</Th>
              <Th>Overrides</Th>
              <Th className="w-[220px]">Direction</Th>
              <Th>Reads as</Th>
              <Th>Top campaign</Th>
              <Th>Trend</Th>
            </tr>
          </thead>
          <tbody>
            {CALIBRATION.detectors.map((d) => {
              const fpPct = Math.round((d.fp / d.overrides) * 100);
              const strict = d.fp >= d.fn;
              return (
                <tr
                  key={d.name}
                  onClick={() => toast(`Would open ${d.name} ${d.ver} in the Detector Library (prototype)`, "sensors")}
                  className="cursor-pointer last:[&>td]:border-b-0 hover:bg-purple-bg"
                >
                  <Td>
                    <div className="font-semibold text-title">
                      {d.name} <span className="font-mono font-medium text-faint">{d.ver}</span>
                    </div>
                    <div className="mt-1"><TypeChip ty={d.ty} /></div>
                  </Td>
                  <Td className="font-mono font-bold text-title">{d.overrides}</Td>
                  <Td>
                    <div className="flex h-2.5 overflow-hidden rounded-full">
                      <div className="bg-red-fg" style={{ width: `${fpPct}%` }} title="Flagged fail → overridden to pass" />
                      <div className="bg-amber-fg" style={{ width: `${100 - fpPct}%` }} title="Passed → overridden to fail" />
                    </div>
                    <div className="mt-1 flex justify-between text-[10.5px] text-faint">
                      <span>{d.fp} false-pos</span>
                      <span>{d.fn} false-neg</span>
                    </div>
                  </Td>
                  <Td>
                    {strict ? <Chip tone="red">Too strict</Chip> : <Chip tone="amber">Too lenient</Chip>}
                  </Td>
                  <Td className="text-[12.5px] text-title">{d.topCampaign}</Td>
                  <Td>
                    <div className="w-[120px]">
                      <AreaChart data={d.trend} width={120} height={34} stroke={strict ? "#dc3545" : "#c2750a"} fill="rgba(220,53,69,.10)" />
                    </div>
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </TableCard>

      <div className="mt-4 overflow-hidden rounded-2xl border border-border bg-card shadow-e1">
        <div className="px-5 py-4">
          <h3 className="text-[15px] font-bold text-title">Auditor calibration — agreement with machine</h3>
        </div>
        <div className="px-5 pb-4">
          {CALIBRATION.auditors.map((a) => (
            <div key={a.name} className="flex items-center gap-4 border-t border-divider py-3">
              <div className="flex flex-1 items-center gap-2.5">
                <div className="grid size-9 shrink-0 place-items-center rounded-full bg-navy text-[12px] font-bold text-white">
                  {a.name.split(" ").map((x) => x[0]).join("")}
                </div>
                <div>
                  <div className="text-[13px] font-semibold text-title">{a.name}</div>
                  <div className="text-[11px] text-body">{a.role} · {a.samples} samples</div>
                </div>
              </div>
              <div className="relative h-2.5 flex-1 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-gradient-to-r from-primary to-indigo" style={{ width: `${a.machineAgreement}%` }} />
                <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-white">
                  {a.machineAgreement}%
                </span>
              </div>
              <div className="w-[90px] shrink-0 text-right text-xs font-semibold" style={{ color: a.vsPeers < 0 ? "#dc3545" : "#28a745" }}>
                {a.vsPeers > 0 ? "+" : ""}{a.vsPeers} vs peers
              </div>
              <div className="w-[110px] shrink-0 text-right">
                {a.lean === "strict" ? <Chip tone="red">Leans strict</Chip>
                  : a.lean === "lenient" ? <Chip tone="amber">Leans lenient</Chip>
                  : <Chip tone="green">Balanced</Chip>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
