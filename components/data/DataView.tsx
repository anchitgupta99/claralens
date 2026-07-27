"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PageHead } from "@/components/ui/PageHead";
import { Card, CardHead } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";
import { AreaChart } from "@/components/ui/AreaChart";
import { SubTabs, type TabDef } from "@/components/ui/SubTabs";
import { Hint, MiniMetric, TableCard, Th, Td } from "@/components/ui/blocks";
import { Modal, Field, Select } from "@/components/ui/Modal";
import { ChannelBadge, ActorBadge } from "@/components/ui/Badges";
import { useToast } from "@/components/ui/Toast";
import { SOURCES, RUNS, PROCESSING, UPLOAD_PREVIEW, type Run } from "@/lib/data/ingestion";
import type { ChipTone } from "@/lib/format";
import type { Channel } from "@/lib/types";

const TABS: TabDef[] = [
  { id: "sources", label: "Sources", icon: "hub" },
  { id: "upload", label: "Upload", icon: "upload_file" },
  { id: "runs", label: "Evaluation runs", icon: "play_circle" },
  { id: "monitor", label: "Processing monitor", icon: "monitor_heart" },
];

const SRC_STATUS: Record<string, [ChipTone, string, string]> = {
  connected: ["green", "Connected", "cloud_done"],
  degraded: ["amber", "Degraded", "cloud_queue"],
  error: ["red", "Error", "cloud_off"],
};
const RUN_STATUS: Record<Run["status"], [ChipTone, string]> = {
  completed: ["green", "Completed"],
  running: ["blue", "Running"],
  queued: ["neutral", "Queued"],
  failed: ["red", "Failed"],
};
const SRC_DOT: Record<string, string> = { connected: "bg-green-fg", degraded: "bg-amber-fg", error: "bg-red-fg" };
const TEMPLATE_NAMES = ["Collections v4", "Outbound Sales v2", "Support v3", "Support Bot v3", "Collections Text v1", "Support Email v1"];

export function DataView() {
  const [tab, setTab] = useState("sources");
  return (
    <>
      <PageHead title="Data & Ingestion" sub="Sources, uploads, evaluation runs, and processing health" />
      <SubTabs tabs={TABS} active={tab} onChange={setTab} />
      {tab === "sources" && <Sources />}
      {tab === "upload" && <Upload />}
      {tab === "runs" && <Runs />}
      {tab === "monitor" && <Monitor />}
    </>
  );
}

function TplCard({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-col gap-3 rounded-2xl border border-border bg-white p-4 shadow-e1">{children}</div>;
}

function Sources() {
  const toast = useToast();
  return (
    <>
      <Hint icon="hub" className="mb-3.5">API connectors, storage buckets, and manual uploads — with per-source health.</Hint>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {SOURCES.map((s) => {
          const st = SRC_STATUS[s.status];
          return (
            <TplCard key={s.name}>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className={`mt-1 size-2.5 shrink-0 rounded-full ${SRC_DOT[s.status]}`} />
                  <div>
                    <div className="text-[14px] font-bold text-title">{s.name}</div>
                    <div className="mt-0.5 text-xs text-body">{s.type}</div>
                  </div>
                </div>
                <Chip tone={st[0]} icon={st[2]}>{st[1]}</Chip>
              </div>
              <div className="flex gap-4 text-[11px] text-faint">
                <span className="flex items-center gap-1"><Icon name="schedule" size={14} />synced {s.lastSync}</span>
                <span className="flex items-center gap-1"><Icon name="show_chart" size={14} />{s.volume}</span>
              </div>
              {s.detail && (
                <Hint icon="info" tone={s.status === "error" ? "red" : "amber"}>{s.detail}</Hint>
              )}
              <div className="flex gap-2">
                {s.status === "error" ? (
                  <button onClick={() => toast("Reconnecting source (prototype)", "sync")} className="inline-flex h-[34px] items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover"><Icon name="sync" size={16} />Reconnect</button>
                ) : (
                  <button onClick={() => toast(`Syncing ${s.name} (prototype)`, "sync")} className="inline-flex h-[34px] items-center gap-1.5 rounded-lg border border-border bg-white px-3 text-xs font-bold text-navy hover:bg-muted"><Icon name="sync" size={16} />Sync now</button>
                )}
                <button onClick={() => toast("Connection test passed (prototype)", "check_circle")} className="inline-flex h-[34px] items-center gap-1.5 rounded-lg border border-border bg-white px-3 text-xs font-bold text-navy hover:bg-muted"><Icon name="wifi_tethering" size={16} />Test</button>
              </div>
            </TplCard>
          );
        })}
      </div>
    </>
  );
}

function Upload() {
  const toast = useToast();
  const okN = UPLOAD_PREVIEW.filter((r) => r.status === "valid").length;
  const warnN = UPLOAD_PREVIEW.filter((r) => r.status === "warn").length;
  const errN = UPLOAD_PREVIEW.filter((r) => r.status === "error").length;
  const mapping: [string, string[]][] = [
    ["Client", ["HDFC Bank", "ICICI Bank", "Airtel"]],
    ["Campaign", ["Collections · HDFC", "Support · ICICI", "Sales · Airtel Postpaid"]],
    ["Default agent", ["— from file —", "Rahul Verma", "Deepa Rao"]],
    ["Channel", ["Auto-detect", "voice", "whatsapp", "sms", "email"]],
    ["Actor", ["Auto-detect", "human", "bot"]],
  ];
  return (
    <>
      <Hint icon="upload_file" className="mb-3.5">Bulk-upload recordings or chat exports, map them to client / campaign / agent / channel / actor, then validate before queueing.</Hint>
      <div onClick={() => toast("File picker (prototype)", "upload_file")} className="grid cursor-pointer place-items-center rounded-2xl border-2 border-dashed border-secondary bg-white/60 px-6 py-12 text-center hover:bg-wash">
        <Icon name="cloud_upload" size={40} className="text-primary" />
        <div className="mt-2 text-sm font-semibold text-title">Drag files here or click to browse</div>
        <div className="mt-1 text-xs text-faint">WAV · MP3 · JSON · CSV · up to 2 GB per batch</div>
      </div>
      <Card className="my-4">
        <CardHead title="Mapping" action={<span className="text-[11px] text-faint">auto-detected from filename where possible</span>} />
        <div className="grid grid-cols-2 gap-3 px-5 pb-5 md:grid-cols-5">
          {mapping.map(([lab, opts]) => (
            <div key={lab}>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.04em] text-body">{lab}</label>
              <Select options={opts} />
            </div>
          ))}
        </div>
      </Card>
      <TableCard
        title={
          <span className="flex items-center gap-2">Validation preview
            <Chip tone="green">{okN} valid</Chip><Chip tone="amber">{warnN} warning</Chip><Chip tone="red">{errN} error</Chip>
          </span>
        }
        foot={
          <>
            <span>Ready to queue <b>{okN}</b> valid files</span>
            <button onClick={() => toast(`Queued ${okN} files for ingestion (prototype)`, "check")} className="inline-flex h-[30px] items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover"><Icon name="check" size={15} />Upload &amp; queue {okN}</button>
          </>
        }
      >
        <table className="w-full border-collapse text-left">
          <thead><tr>{["File", "Client", "Campaign", "Agent", "Channel", "Actor", "Status"].map((h) => <Th key={h}>{h}</Th>)}</tr></thead>
          <tbody>
            {UPLOAD_PREVIEW.map((r) => (
              <tr key={r.file} className="last:[&>td]:border-b-0">
                <Td className="font-mono text-xs">{r.file}</Td>
                <Td className="text-[12.5px] text-title">{r.client}</Td>
                <Td className="text-[12.5px] text-title">{r.campaign}</Td>
                <Td className="text-[12.5px] text-title">{r.agent}</Td>
                <Td>{r.channel === "—" ? "—" : <ChannelBadge channel={r.channel as Channel} />}</Td>
                <Td>{r.actor === "—" ? "—" : <ActorBadge actor={r.actor} />}</Td>
                <Td>{r.status === "valid" ? <Chip tone="green">Valid</Chip> : r.status === "warn" ? <Chip tone="amber">Needs mapping</Chip> : <Chip tone="red">Unsupported</Chip>}</Td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableCard>
    </>
  );
}

function Runs() {
  const router = useRouter();
  const toast = useToast();
  const [detail, setDetail] = useState<Run | null>(null);
  const [newRun, setNewRun] = useState(false);
  const [mode, setMode] = useState<"Auto" | "Manual">("Auto");

  const count = (s: Run["status"]) => RUNS.filter((r) => r.status === s).length;

  return (
    <>
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MiniMetric label="Running" value={count("running")} sub="in progress" />
        <MiniMetric label="Queued" value={count("queued")} sub="waiting" />
        <MiniMetric label="Completed" value={count("completed")} sub="today" />
        <MiniMetric label="Failed" value={count("failed")} sub="needs attention" tone="red" />
      </div>
      <TableCard
        title="Evaluation runs"
        action={<button onClick={() => setNewRun(true)} className="inline-flex h-[30px] items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover"><Icon name="add" size={16} />New run</button>}
      >
        <table className="w-full border-collapse text-left">
          <thead><tr>{["Run", "Template", "Scope", "Mode", "Progress", "Results", "Status"].map((h) => <Th key={h}>{h}</Th>)}</tr></thead>
          <tbody>
            {RUNS.map((r) => {
              const st = RUN_STATUS[r.status];
              return (
                <tr key={r.id} onClick={() => setDetail(r)} className="cursor-pointer last:[&>td]:border-b-0 hover:bg-purple-bg">
                  <Td className="font-mono text-[13px] text-title">{r.id}</Td>
                  <Td><Chip className="font-medium">{r.template}</Chip></Td>
                  <Td className="text-xs text-title">{r.scope}<div className="text-[11px] text-faint">{r.created}</div></Td>
                  <Td><span className={`inline-flex items-center rounded-[6px] px-1.5 py-0.5 text-[11px] font-semibold ${r.mode === "Auto" ? "bg-[#e9f6ff] text-[#0a6ebd]" : "bg-[#f3effb] text-[#57329a]"}`}>{r.mode}</span></Td>
                  <Td className="w-[150px]">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div className={`h-full rounded-full ${r.status === "failed" ? "bg-red-fg" : r.status === "running" ? "bg-blue-fg" : "bg-green-fg"}`} style={{ width: `${r.progress}%` }} />
                    </div>
                    <div className="mt-1 text-[11px] text-body">{r.progress}%</div>
                  </Td>
                  <Td className="whitespace-nowrap text-[11.5px]"><span className="text-green-fg">{r.evaluated.toLocaleString()} ✓</span> · <span className="text-neutral-fg">{r.notEval} n/e</span> · <span className="text-red-fg">{r.failed} ✗</span></Td>
                  <Td><Chip tone={st[0]}>{st[1]}</Chip></Td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </TableCard>

      {detail && (
        <Modal
          title={<>{detail.id} <Chip tone={RUN_STATUS[detail.status][0]}>{RUN_STATUS[detail.status][1]}</Chip></>}
          onClose={() => setDetail(null)}
          maxWidth={520}
          footer={
            <>
              <button onClick={() => { setDetail(null); toast("Re-run queued (prototype)", "refresh"); }} className="inline-flex h-[34px] items-center gap-1.5 rounded-lg border border-border bg-white px-3 text-xs font-bold text-navy hover:bg-muted"><Icon name="refresh" size={16} />Re-run</button>
              <button onClick={() => router.push("/interactions")} className="inline-flex h-[34px] items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover"><Icon name="open_in_new" size={16} />View results</button>
            </>
          }
        >
          <div className="text-[13px] text-title">{detail.template} · {detail.mode} run</div>
          <div className="mb-3.5 text-xs text-body">{detail.scope} · created {detail.created}</div>
          {detail.error && <Hint icon="error" tone="red" className="mb-3">{detail.error}</Hint>}
          <div className="grid grid-cols-3 gap-3">
            {[[detail.evaluated.toLocaleString(), "evaluated"], [String(detail.notEval), "not evaluable"], [String(detail.failed), "failed"]].map(([v, l], i) => (
              <div key={l} className="rounded-xl border border-border bg-wash p-3 text-center">
                <b className={`block text-lg font-bold ${i === 2 && detail.failed ? "text-red-fg" : "text-title"}`}>{v}</b>
                <span className="text-[11px] text-body">{l}</span>
              </div>
            ))}
          </div>
        </Modal>
      )}

      {newRun && (
        <Modal
          title="New evaluation run"
          onClose={() => setNewRun(false)}
          maxWidth={480}
          footer={
            <>
              <button onClick={() => setNewRun(false)} className="inline-flex h-[34px] items-center rounded-lg border border-border bg-white px-3 text-xs font-bold text-navy hover:bg-muted">Cancel</button>
              <button onClick={() => { setNewRun(false); toast(`${mode} run queued (prototype)`, "play_circle"); }} className="inline-flex h-[34px] items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover"><Icon name="play_arrow" size={16} />Start run</button>
            </>
          }
        >
          <Field label="Select interactions by filter"><Select options={["Collections · HDFC · voice · today", "Sales · Airtel · voice · today", "Support · ICICI · all · today", "All not-yet-evaluated"]} /></Field>
          <Field label="Template"><Select options={TEMPLATE_NAMES} /></Field>
          <Field label="Mode">
            <div className="inline-flex overflow-hidden rounded-lg border border-border">
              {(["Auto", "Manual"] as const).map((m) => (
                <button key={m} onClick={() => setMode(m)} className={`px-4 py-1.5 text-xs font-semibold ${mode === m ? "bg-navy text-white" : "bg-white text-body"}`}>{m}</button>
              ))}
            </div>
          </Field>
          <Hint>Auto keeps evaluating new matching interactions; Manual runs once now.</Hint>
        </Modal>
      )}
    </>
  );
}

function Monitor() {
  const toast = useToast();
  const [retried, setRetried] = useState<Set<string>>(new Set());
  const p = PROCESSING;
  return (
    <>
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MiniMetric label="Queue depth" value={p.queueDepth.toLocaleString()} sub="interactions waiting" />
        <MiniMetric label="Latency p50" value={p.p50} sub="ingest → scored" />
        <MiniMetric label="Latency p95" value={p.p95} sub="ingest → scored" />
        <MiniMetric label="Failure rate" value={p.failRate} sub="last 24h" />
      </div>
      <Card className="mb-4">
        <CardHead title="Throughput — evaluations / min" action={<Chip tone="green">healthy</Chip>} />
        <div className="px-5 pb-5 pt-3"><AreaChart data={p.throughput} width={860} height={150} stroke="#28a745" fill="rgba(40,167,69,.12)" /></div>
      </Card>
      <TableCard title="Recent failures" action={<span className="text-[11px] text-faint">{p.failures.length} in the last hour</span>}>
        <table className="w-full border-collapse text-left">
          <thead><tr>{["Interaction", "Stage", "Error", "When", ""].map((h, i) => <Th key={i}>{h}</Th>)}</tr></thead>
          <tbody>
            {p.failures.map((f) => (
              <tr key={f.id} className="last:[&>td]:border-b-0">
                <Td className="font-mono text-[13px] text-title">{f.id}</Td>
                <Td><Chip>{f.stage}</Chip></Td>
                <Td className="text-[12.5px] text-body">{f.error}</Td>
                <Td className="whitespace-nowrap text-xs text-faint">{f.when}</Td>
                <Td>
                  {f.retryable ? (
                    <button
                      disabled={retried.has(f.id)}
                      onClick={() => { setRetried((s) => new Set(s).add(f.id)); toast(`Retrying ${f.id} (prototype)`, "refresh"); }}
                      className="inline-flex h-[30px] items-center gap-1.5 rounded-lg border border-border bg-white px-3 text-xs font-bold text-navy hover:bg-muted disabled:opacity-50"
                    ><Icon name="refresh" size={15} />Retry</button>
                  ) : (
                    <Chip>Not retryable</Chip>
                  )}
                </Td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableCard>
    </>
  );
}
