"use client";

import { useState } from "react";
import Link from "next/link";
import { PageHead } from "@/components/ui/PageHead";
import { Card, CardHead } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Hint, MiniMetric } from "@/components/ui/blocks";
import { Field, Select } from "@/components/ui/Modal";
import { MultiSelect } from "@/components/ui/MultiSelect";
import { useToast } from "@/components/ui/Toast";
import {
  FETCH_CONNECTIONS, FREQUENCY_OPTIONS, DURATION_OPERATORS,
  CAMPAIGN_OPTIONS, AGENT_OPTIONS, DISPOSITION_OPTIONS, type Batch,
} from "@/lib/data/batches";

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
  const c = batch.criteria;
  const [previewed, setPreviewed] = useState(false);
  const [campaigns, setCampaigns] = useState<string[]>(c?.campaigns ?? []);
  const [agents, setAgents] = useState<string[]>(c?.agents ?? []);
  const [dispositions, setDispositions] = useState<string[]>(c?.dispositions ?? []);
  const [durationOp, setDurationOp] = useState<string>(c?.durationOp ?? "Any");
  const [durationSec, setDurationSec] = useState<string>(c?.durationSec ? String(c.durationSec) : "");

  // any criteria change invalidates the previewed count
  const reset = () => setPreviewed(false);
  const withReset = (fn: (v: string[]) => void) => (v: string[]) => { fn(v); reset(); };

  return (
    <Card>
      <CardHead title="Fetch from a connection" action={<span className="text-[11px] text-faint">Claralens counts matches before pulling</span>} />
      <div className="grid grid-cols-2 gap-3 px-5 pb-3 md:grid-cols-4">
        <Field label="Connection"><Select options={FETCH_CONNECTIONS} defaultValue={c?.connection} /></Field>
        <Field label="Date from"><Select options={["1 Jan 2026", "1 Apr 2026", "1 Jul 2026"]} defaultValue={c?.dateFrom} /></Field>
        <Field label="Date to"><Select options={["1 Aug 2026", "23 Jul 2026", "1 Jul 2026"]} defaultValue={c?.dateTo} /></Field>
        <Field label="Frequency"><Select options={FREQUENCY_OPTIONS} defaultValue={c?.frequency} /></Field>
        <Field label="Campaign"><MultiSelect options={CAMPAIGN_OPTIONS.slice(1)} selected={campaigns} onChange={withReset(setCampaigns)} placeholder="All campaigns" /></Field>
        <Field label="Agent"><MultiSelect options={AGENT_OPTIONS.slice(1)} selected={agents} onChange={withReset(setAgents)} placeholder="All agents" /></Field>
        <Field label="Disposition"><MultiSelect options={DISPOSITION_OPTIONS.slice(1)} selected={dispositions} onChange={withReset(setDispositions)} placeholder="All dispositions" /></Field>
        <div className="md:col-span-2">
          <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.04em] text-body">Call duration</label>
          <div className="flex items-center gap-2">
            <Select options={DURATION_OPERATORS} value={durationOp} onChange={(e) => { setDurationOp(e.target.value); reset(); }} className="max-w-[150px]" />
            <input
              type="number"
              min={0}
              value={durationSec}
              disabled={durationOp === "Any"}
              onChange={(e) => { setDurationSec(e.target.value); reset(); }}
              placeholder="30"
              className="h-9 w-24 rounded-lg border border-border bg-white px-3 text-[13px] text-fg outline-none disabled:bg-muted disabled:opacity-60"
            />
            <span className="text-[12px] text-body">seconds</span>
          </div>
        </div>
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

const UPLOAD_STEPS: [string, string][] = [
  ["download", "Download the template above"],
  ["edit_note", "Add one row per call — client, campaign, agent, channel, actor"],
  ["link", "Paste each recording's audio URL into the audio_url column"],
  ["upload", "Upload the filled-in sheet — Claralens fetches the audio from each URL"],
];

const TEMPLATE_COLUMNS = ["client", "campaign", "agent", "channel", "actor", "audio_url"];

function UploadPanel() {
  const toast = useToast();
  const [type, setType] = useState("Call");

  return (
    <Card className="px-5 py-8 md:px-10">
      {/* type selector */}
      <div className="mx-auto max-w-[320px]">
        <Select options={["Call", "Chat"]} value={type} onChange={(e) => setType(e.target.value)} />
      </div>

      {/* sample download */}
      <div className="mt-6 text-center">
        <p className="text-[13px] text-body">Download the template to see the {type.toLowerCase()} format</p>
        <button onClick={() => toast(`${type} template downloaded (prototype)`, "download")} className="mt-1 text-[14px] font-bold text-primary underline hover:no-underline">Click to Download</button>
      </div>

      {/* template preview */}
      <div className="mx-auto mt-8 max-w-[560px] overflow-hidden rounded-xl border border-border shadow-e1">
        <div className="flex items-center gap-2 border-b border-divider bg-secondary/60 px-4 py-2">
          <Icon name="table_chart" size={16} className="text-navy" />
          <span className="text-[12px] font-bold text-navy">calls_template.csv</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[11px]">
            <thead>
              <tr className="bg-wash/60">
                {TEMPLATE_COLUMNS.map((col) => (
                  <th key={col} className={`whitespace-nowrap px-3 py-2 font-bold ${col === "audio_url" ? "text-primary" : "text-body"}`}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-divider text-faint">
                <td className="px-3 py-2">Acme Corp</td>
                <td className="px-3 py-2">Renewals Q3</td>
                <td className="px-3 py-2">P. Sharma</td>
                <td className="px-3 py-2">Voice</td>
                <td className="px-3 py-2">Agent</td>
                <td className="whitespace-nowrap px-3 py-2 font-mono text-primary">https://…/call-8842.mp3</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <p className="mx-auto mt-2 max-w-[560px] text-center text-[11.5px] text-faint">
        No need to upload audio files — just make sure each <span className="font-semibold text-body">audio_url</span> is reachable and Claralens pulls the recording.
      </p>

      {/* dropzone */}
      <div onClick={() => toast("File picker (prototype)", "upload_file")} className="mx-auto mt-6 max-w-[560px] cursor-pointer rounded-2xl border-2 border-dashed border-secondary bg-wash/50 px-6 py-6 text-center hover:bg-wash">
        <p className="text-[13px] font-semibold text-faint">CSV or XLSX sheet — no audio files needed</p>
        <p className="mt-1 text-[13.5px] text-body">Drag and drop your sheet here or <span className="font-bold text-primary underline">Choose a file</span></p>
      </div>

      <div className="mt-5 text-center">
        <button onClick={() => toast("Sheet uploaded — fetching audio from URLs & adding to batch (prototype)", "check")} className="inline-flex h-[42px] items-center gap-2 rounded-xl bg-primary px-6 text-sm font-bold text-white shadow-e1 hover:opacity-90">
          <Icon name="upload" size={18} />Upload Sheet
        </button>
      </div>

      {/* instructions */}
      <div className="relative mt-10 rounded-2xl border border-border px-5 pb-4 pt-6">
        <span className="absolute -top-2.5 left-4 bg-card px-2 text-[12px] font-semibold text-body">Instructions</span>
        <p className="mb-4 text-[12px] text-faint">The sheet tells Claralens which recording is which, and where to find it.</p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {UPLOAD_STEPS.map(([icon, text], i) => (
            <div key={i} className="flex items-start gap-2.5">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-wash text-primary"><Icon name={icon} size={18} /></span>
              <span className="pt-0.5 text-[11.5px] leading-snug text-body">{text}</span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
