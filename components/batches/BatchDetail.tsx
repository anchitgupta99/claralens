"use client";

import { useState } from "react";
import Link from "next/link";
import { PageHead } from "@/components/ui/PageHead";
import { Card, CardHead } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";
import { ChannelBadge, ActorBadge } from "@/components/ui/Badges";
import { Hint, MiniMetric, TableCard, Th, Td } from "@/components/ui/blocks";
import { Field, Select } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import {
  FETCH_CONNECTIONS, FREQUENCY_OPTIONS, DURATION_OPTIONS,
  CAMPAIGN_OPTIONS, AGENT_OPTIONS, DISPOSITION_OPTIONS, type Batch,
} from "@/lib/data/batches";
import { UPLOAD_PREVIEW } from "@/lib/data/ingestion";
import type { Channel } from "@/lib/types";

export function BatchDetail({ batch }: { batch: Batch }) {
  const [mode, setMode] = useState<"fetch" | "upload">(batch.origin);

  return (
    <>
      <Link href="/batches" className="mb-3 inline-flex items-center gap-1 text-[13px] font-semibold text-primary hover:underline">
        <Icon name="arrow_back" size={16} />All batches
      </Link>
      <PageHead title={batch.name} sub={`${batch.id} · created ${batch.created} by ${batch.createdBy}`} />

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MiniMetric label="Interactions" value={batch.count > 0 ? batch.count.toLocaleString() : "—"} sub="in this batch" />
        <MiniMetric label="Origin" value={batch.origin === "fetch" ? "Fetched" : "Uploaded"} sub="how it was created" />
        <MiniMetric label="Date range" value={batch.dateRange} sub="covered" />
        <MiniMetric label="Assignment" value={batch.assignedTo ? "Assigned" : "None"} sub={batch.assignedTo ?? "assign a template"} />
      </div>

      <div className="mb-4 inline-flex overflow-hidden rounded-lg border border-border">
        {(["fetch", "upload"] as const).map((m) => (
          <button key={m} onClick={() => setMode(m)} className={`inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold ${mode === m ? "bg-navy text-white" : "bg-white text-body"}`}>
            <Icon name={m === "fetch" ? "cloud_download" : "upload_file"} size={15} />{m === "fetch" ? "Fetch from connection" : "Upload files"}
          </button>
        ))}
      </div>

      {mode === "fetch" ? <FetchPanel batch={batch} /> : <UploadPanel />}
    </>
  );
}

function FetchPanel({ batch }: { batch: Batch }) {
  const toast = useToast();
  const [previewed, setPreviewed] = useState(false);
  const c = batch.criteria;
  return (
    <Card>
      <CardHead title="Fetch from a connection" action={<span className="text-[11px] text-faint">Claralens counts matches before pulling</span>} />
      <div className="grid grid-cols-2 gap-3 px-5 pb-3 md:grid-cols-4">
        <Field label="Connection"><Select options={FETCH_CONNECTIONS} defaultValue={c?.connection} /></Field>
        <Field label="Date from"><Select options={["1 Jan 2026", "1 Apr 2026", "1 Jul 2026"]} defaultValue={c?.dateFrom} /></Field>
        <Field label="Date to"><Select options={["1 Aug 2026", "23 Jul 2026", "1 Jul 2026"]} defaultValue={c?.dateTo} /></Field>
        <Field label="Frequency"><Select options={FREQUENCY_OPTIONS} defaultValue={c?.frequency} /></Field>
        <Field label="Campaign"><Select options={CAMPAIGN_OPTIONS} defaultValue={c?.campaign} /></Field>
        <Field label="Agent"><Select options={AGENT_OPTIONS} defaultValue={c?.agent} /></Field>
        <Field label="Disposition"><Select options={DISPOSITION_OPTIONS} defaultValue={c?.disposition} /></Field>
        <Field label="Min duration"><Select options={DURATION_OPTIONS} defaultValue={c?.minDuration} /></Field>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-divider px-5 py-3.5">
        {previewed ? (
          <Hint icon="filter_alt" tone="amber" className="flex-1"><b>3,240 calls</b> fit this description.</Hint>
        ) : (
          <span className="text-xs text-body">Set your criteria, then preview how many calls match.</span>
        )}
        <div className="flex gap-2">
          <button onClick={() => setPreviewed(true)} className="inline-flex h-[34px] items-center gap-1.5 rounded-lg border border-border bg-white px-3 text-xs font-bold text-navy hover:bg-muted"><Icon name="search" size={16} />Preview matches</button>
          <button disabled={!previewed} onClick={() => toast("Fetching 3,240 calls into batch (prototype)", "cloud_download")} className="inline-flex h-[34px] items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover disabled:opacity-50"><Icon name="download" size={16} />Fetch into batch</button>
        </div>
      </div>
    </Card>
  );
}

function UploadPanel() {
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
      <div onClick={() => toast("File picker (prototype)", "upload_file")} className="grid cursor-pointer place-items-center rounded-2xl border-2 border-dashed border-secondary bg-white/60 px-6 py-12 text-center hover:bg-wash">
        <Icon name="cloud_upload" size={40} className="text-primary" />
        <div className="mt-2 text-sm font-semibold text-title">Drag files here or click to browse</div>
        <div className="mt-1 text-xs text-faint">WAV · MP3 · JSON · CSV · single file or bulk, up to 2 GB per batch</div>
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
            <span>Ready to add <b>{okN}</b> valid files to this batch</span>
            <button onClick={() => toast(`Added ${okN} files to batch (prototype)`, "check")} className="inline-flex h-[30px] items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover"><Icon name="check" size={15} />Add {okN} to batch</button>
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
