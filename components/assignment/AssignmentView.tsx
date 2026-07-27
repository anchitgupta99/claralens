"use client";

import { useState } from "react";
import { PageHead } from "@/components/ui/PageHead";
import { Chip } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";
import { Hint, MiniMetric, TableCard, Th, Td } from "@/components/ui/blocks";
import { Modal, Field, Select, TextInput } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { ASSIGNMENTS_LIST, type Assignment } from "@/lib/data/assignments";
import { ALL_TEMPLATE_NAMES } from "@/lib/data/quality-config";
import { BATCHES } from "@/lib/data/batches";
import type { ChipTone } from "@/lib/format";

const STATUS_META: Record<Assignment["status"], [ChipTone, string]> = {
  active: ["blue", "Active"],
  completed: ["green", "Completed"],
  draft: ["neutral", "Draft"],
};

export function AssignmentView() {
  const toast = useToast();
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [template, setTemplate] = useState(ALL_TEMPLATE_NAMES[0]);
  const [batch, setBatch] = useState(BATCHES[0].name);

  const count = (s: Assignment["status"]) => ASSIGNMENTS_LIST.filter((a) => a.status === s).length;

  return (
    <>
      <PageHead
        title="Assignment"
        sub="Point a template at a batch to evaluate it — the only trigger for evaluation."
      />
      <Hint icon="assignment_turned_in" className="mb-3.5">
        An <b>assignment</b> = name + template + batch. Creating one evaluates that batch. Results land in <b>Interactions</b>, filterable by assignment.
      </Hint>

      <div className="mb-4 grid grid-cols-3 gap-3">
        <MiniMetric label="Active" value={count("active")} sub="evaluating" />
        <MiniMetric label="Completed" value={count("completed")} sub="finished" />
        <MiniMetric label="Draft" value={count("draft")} sub="not started" />
      </div>

      <TableCard
        title="Assignments"
        action={
          <button onClick={() => setCreating(true)} className="inline-flex h-[30px] items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover">
            <Icon name="add" size={16} />New assignment
          </button>
        }
      >
        <table className="w-full border-collapse text-left">
          <thead><tr>{["Assignment", "Template", "Batch", "Results", "Status"].map((h) => <Th key={h}>{h}</Th>)}</tr></thead>
          <tbody>
            {ASSIGNMENTS_LIST.map((a) => {
              const st = STATUS_META[a.status];
              return (
                <tr key={a.id} className="last:[&>td]:border-b-0">
                  <Td>
                    <b className="text-title">{a.name}</b>
                    <div className="font-mono text-[11px] text-faint">{a.id} · {a.created}</div>
                  </Td>
                  <Td><Chip className="font-medium">{a.template}</Chip></Td>
                  <Td className="text-[12.5px] text-title">{a.batchName}</Td>
                  <Td className="whitespace-nowrap text-[11.5px]">
                    {a.status === "draft" ? (
                      <span className="text-faint">not started</span>
                    ) : (
                      <><span className="text-green-fg">{a.evaluated.toLocaleString()} ✓</span> · <span className="text-neutral-fg">{a.notEval} n/e</span> · <span className="text-red-fg">{a.failed} ✗</span></>
                    )}
                  </Td>
                  <Td><Chip tone={st[0]}>{st[1]}</Chip></Td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </TableCard>

      {creating && (
        <Modal
          title="New assignment"
          onClose={() => setCreating(false)}
          footer={
            <>
              <button onClick={() => setCreating(false)} className="inline-flex h-[34px] items-center rounded-lg border border-border bg-white px-3 text-xs font-bold text-navy hover:bg-muted">Cancel</button>
              <button
                onClick={() => { setCreating(false); toast(`Assignment created — evaluating "${batch}" with ${template} (prototype)`, "play_circle"); }}
                className="inline-flex h-[34px] items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover"
              >
                <Icon name="play_arrow" size={16} />Create assignment
              </button>
            </>
          }
        >
          <Field label="Assignment name"><TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Collections Q3 audit" /></Field>
          <Field label="Template"><Select options={ALL_TEMPLATE_NAMES} value={template} onChange={(e) => setTemplate(e.target.value)} /></Field>
          <Field label="Batch"><Select options={BATCHES.map((b) => b.name)} value={batch} onChange={(e) => setBatch(e.target.value)} /></Field>
          <Hint>The batch already carries its own scope (campaign, agent, date). No criteria to re-enter here.</Hint>
        </Modal>
      )}
    </>
  );
}
