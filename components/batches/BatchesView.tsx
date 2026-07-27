"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PageHead } from "@/components/ui/PageHead";
import { Chip } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";
import { ChannelBadge } from "@/components/ui/Badges";
import { Hint, MiniMetric, TableCard, Th, Td } from "@/components/ui/blocks";
import { Modal, Field, TextInput } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { BATCHES, type Batch } from "@/lib/data/batches";
import type { ChipTone } from "@/lib/format";

const ORIGIN_META: Record<Batch["origin"], [ChipTone, string, string]> = {
  fetch: ["blue", "Fetched", "cloud_download"],
  upload: ["purple", "Uploaded", "upload_file"],
};
const STATUS_META: Record<Batch["status"], [ChipTone, string]> = {
  ready: ["green", "Ready"],
  populating: ["blue", "Populating"],
  empty: ["neutral", "Empty"],
};

export function BatchesView() {
  const router = useRouter();
  const toast = useToast();
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");

  const count = (s: Batch["status"]) => BATCHES.filter((b) => b.status === s).length;

  return (
    <>
      <PageHead
        title="Batches"
        sub="Every set of interactions in Claralens — fetched from a connection or uploaded."
      />
      <Hint icon="dataset" className="mb-3.5">
        A <b>batch</b> is the unit of data you evaluate. Create one, then open it to populate it by <b>fetch</b> or <b>upload</b>. Assign a template to it on the <b>Assignment</b> page to score it.
      </Hint>

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MiniMetric label="Ready" value={count("ready")} sub="ready to assign" />
        <MiniMetric label="Populating" value={count("populating")} sub="fetching data" />
        <MiniMetric label="Empty" value={count("empty")} sub="awaiting data" />
        <MiniMetric label="Total" value={BATCHES.length} sub="batches" />
      </div>

      <TableCard
        title="Batches"
        action={
          <button
            onClick={() => setCreating(true)}
            className="inline-flex h-[30px] items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover"
          >
            <Icon name="add" size={16} />New batch
          </button>
        }
      >
        <table className="w-full border-collapse text-left">
          <thead><tr>{["Batch", "Origin", "Contents", "Date range", "Assignment", "Status"].map((h) => <Th key={h}>{h}</Th>)}</tr></thead>
          <tbody>
            {BATCHES.map((b) => {
              const o = ORIGIN_META[b.origin];
              const st = STATUS_META[b.status];
              return (
                <tr key={b.id} onClick={() => router.push(`/batches/${b.id}`)} className="cursor-pointer last:[&>td]:border-b-0 hover:bg-purple-bg">
                  <Td>
                    <b className="text-title">{b.name}</b>
                    <div className="font-mono text-[11px] text-faint">{b.id}</div>
                  </Td>
                  <Td><Chip tone={o[0]} icon={o[2]}>{o[1]}</Chip></Td>
                  <Td>
                    {b.count > 0 ? (
                      <div className="flex items-center gap-2">
                        <span className="text-[13px] font-semibold text-title">{b.count.toLocaleString()}</span>
                        <span className="flex gap-1">{b.channels.map((c) => <ChannelBadge key={c} channel={c} />)}</span>
                      </div>
                    ) : (
                      <span className="text-placeholder">—</span>
                    )}
                    {b.campaigns.length > 0 && <div className="mt-0.5 text-[11px] text-faint">{b.campaigns.join(" · ")}</div>}
                  </Td>
                  <Td className="whitespace-nowrap text-[12.5px] text-body">{b.dateRange}</Td>
                  <Td>{b.assignedTo ? <span className="text-[12.5px] text-title">{b.assignedTo}</span> : <Chip>Unassigned</Chip>}</Td>
                  <Td><Chip tone={st[0]}>{st[1]}</Chip></Td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </TableCard>

      {creating && (
        <Modal
          title="New batch"
          onClose={() => setCreating(false)}
          footer={
            <>
              <button onClick={() => setCreating(false)} className="inline-flex h-[34px] items-center rounded-lg border border-border bg-white px-3 text-xs font-bold text-navy hover:bg-muted">Cancel</button>
              <button
                onClick={() => { setCreating(false); toast(`Batch "${name || "Untitled"}" created — add data next (prototype)`, "dataset"); router.push("/batches/BATCH-1042"); }}
                className="inline-flex h-[34px] items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover"
              >
                <Icon name="arrow_forward" size={16} />Create &amp; add data
              </button>
            </>
          }
        >
          <Field label="Batch name"><TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. HDFC Collections · Aug voice" /></Field>
          <Hint>You&apos;ll choose <b>fetch</b> or <b>upload</b> to populate it on the next screen.</Hint>
        </Modal>
      )}
    </>
  );
}
