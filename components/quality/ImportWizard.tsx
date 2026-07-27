"use client";

import { useRef, useState } from "react";
import { clsx } from "@/lib/clsx";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import { Hint, Th, Td } from "@/components/ui/blocks";
import { useToast } from "@/components/ui/Toast";

const STEPS = ["Upload", "Parse", "Review", "Publish"];

// Template schema: column key → what the importer expects in it.
const COLUMNS: [string, string][] = [
  ["name", "Detector name"],
  ["type", "rule (keyword / pattern) or instr (instruction-judged)"],
  ["pass", "What a passing interaction looks like"],
  ["fail", "What a failing interaction looks like"],
  ["na", "When the detector does not apply"],
  ["channels", "voice, whatsapp, sms, email — semicolon-separated"],
  ["tags", "e.g. Compliance; Collections — semicolon-separated"],
];

// One filled-in example, shown on screen and shipped inside the template.
const SAMPLE: Record<string, string> = {
  name: "Legal-threat",
  type: "instr",
  pass: "Agent references only actions the client is genuinely pursuing, with no coercive framing.",
  fail: "Agent implies legal action or enforcement the client is not actually taking, to pressure payment.",
  na: "No payment pressure or consequence is discussed.",
  channels: "voice",
  tags: "Compliance; Collections",
};

function buildTemplateCsv(): string {
  const headers = COLUMNS.map(([k]) => k);
  const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const row = headers.map((h) => esc(SAMPLE[h]));
  return `${headers.join(",")}\n${row.join(",")}\n`;
}

function MI({ icon, color }: { icon: string; color: "green" | "amber" }) {
  return <Icon name={icon} size={16} className={color === "green" ? "text-green-fg" : "text-amber-fg"} />;
}

export function ImportWizard({ onClose }: { onClose: () => void }) {
  const toast = useToast();
  const [step, setStep] = useState(0);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  function downloadTemplate() {
    const blob = new Blob([buildTemplateCsv()], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "claralens-detectors-template.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast("Template downloaded", "download");
  }

  const canAdvance = step !== 0 || fileName !== null;

  return (
    <Modal
      title={<><Icon name="upload" size={18} />Import detectors</>}
      onClose={onClose}
      maxWidth={620}
      footer={
        <>
          {step > 0 && <button onClick={() => setStep((s) => s - 1)} className="inline-flex h-[34px] items-center gap-1.5 rounded-lg border border-border bg-white px-3 text-xs font-bold text-navy hover:bg-muted"><Icon name="arrow_back" size={16} />Back</button>}
          <div className="flex-1" />
          {step < 3 ? (
            <button onClick={() => canAdvance && setStep((s) => s + 1)} disabled={!canAdvance} className={clsx("inline-flex h-[34px] items-center gap-1.5 rounded-lg px-3 text-xs font-bold text-white", canAdvance ? "bg-navy hover:bg-navy-hover" : "cursor-not-allowed bg-navy/40")}>Next<Icon name="arrow_forward" size={16} /></button>
          ) : (
            <button onClick={() => { onClose(); toast("Imported 143 detectors as Moments (prototype)", "visibility"); }} className="inline-flex h-[34px] items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover"><Icon name="check" size={16} />Publish as Moments</button>
          )}
        </>
      }
    >
      {/* stepper */}
      <div className="mb-4 flex items-center gap-2">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div className={clsx("flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-semibold", i === step ? "bg-navy text-white" : i < step ? "bg-green-bg text-green-fg" : "bg-muted text-faint")}>
              <span className="grid size-4 place-items-center rounded-full bg-white/25 text-[10px]">{i < step ? "✓" : i + 1}</span>{s}
            </div>
            {i < STEPS.length - 1 && <div className="h-px w-4 bg-divider" />}
          </div>
        ))}
      </div>

      {step === 0 && (
        <>
          <Hint>Upload a CSV of detectors exported from your old QA tool — or built from the template below. Nothing imports into a scored template without review.</Hint>

          {/* template + schema */}
          <div className="mt-3 rounded-xl border border-border">
            <div className="flex items-center justify-between gap-3 border-b border-divider px-3.5 py-2.5">
              <div className="text-[11px] font-bold uppercase tracking-[0.06em] text-faint">Required columns</div>
              <button onClick={downloadTemplate} className="inline-flex h-[30px] items-center gap-1.5 rounded-lg border border-border bg-white px-2.5 text-xs font-bold text-navy hover:bg-muted"><Icon name="download" size={15} />Download template</button>
            </div>
            <table className="w-full border-collapse text-left">
              <tbody>
                {COLUMNS.map(([key, desc], i) => (
                  <tr key={key} className={clsx(i < COLUMNS.length - 1 && "border-b border-divider")}>
                    <td className="whitespace-nowrap px-3.5 py-2 align-top font-mono text-[12px] font-bold text-navy">{key}</td>
                    <td className="px-3.5 py-2 align-top text-[12px] text-body">{desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* sample row */}
          <div className="mt-3">
            <div className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.06em] text-faint">Sample row</div>
            <div className="overflow-x-auto rounded-xl border border-border bg-wash">
              <table className="w-full border-collapse text-left">
                <thead><tr>{COLUMNS.map(([k]) => <Th key={k} className="font-mono normal-case">{k}</Th>)}</tr></thead>
                <tbody><tr className="[&>td]:border-b-0">{COLUMNS.map(([k]) => <Td key={k} className="max-w-[180px] whitespace-nowrap text-[12px] text-body"><span className="block max-w-[180px] truncate" title={SAMPLE[k]}>{SAMPLE[k]}</span></Td>)}</tr></tbody>
              </table>
            </div>
          </div>

          {/* upload control */}
          <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={(e) => setFileName(e.target.files?.[0]?.name ?? null)} />
          <button
            onClick={() => fileRef.current?.click()}
            className={clsx(
              "mt-3 flex w-full flex-col items-center gap-1.5 rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors",
              fileName ? "border-green-fg/40 bg-green-bg" : "border-border bg-wash hover:border-navy/40 hover:bg-muted",
            )}
          >
            <Icon name={fileName ? "check_circle" : "upload_file"} size={26} className={fileName ? "text-green-fg" : "text-faint"} />
            {fileName ? (
              <><span className="text-[13px] font-bold text-title">{fileName}</span><span className="text-[11px] text-body">Click to choose a different file</span></>
            ) : (
              <><span className="text-[13px] font-bold text-title">Choose a CSV file</span><span className="text-[11px] text-faint">or drag it here</span></>
            )}
          </button>
        </>
      )}

      {step === 1 && (
        <div className="grid grid-cols-3 gap-3">
          {[["143", "detectors found", false], ["128", "map cleanly", false], ["15", "need review", true]].map(([v, l, amber]) => (
            <div key={l as string} className="rounded-xl border border-border bg-wash p-3 text-center"><b className={clsx("block text-lg font-bold", amber ? "text-amber-fg" : "text-title")}>{v}</b><span className="text-[11px] text-body">{l}</span></div>
          ))}
        </div>
      )}

      {step === 2 && (
        <>
          <div className="mb-2 text-[11px] font-bold uppercase tracking-[0.06em] text-faint">Review mapping — free-text prompt → three conditions</div>
          <div className="overflow-hidden rounded-xl border border-border">
            <table className="w-full border-collapse text-left">
              <thead><tr>{["Detector", "Pass", "Fail", "N/A", "Scope"].map((h) => <Th key={h}>{h}</Th>)}</tr></thead>
              <tbody>
                {[
                  ["Legal-threat", "check", "check", "check"],
                  ["Repayment-nudge", "check", "check", "priority_high"],
                  ["Silence-gap", "check", "priority_high", "priority_high"],
                ].map(([name, p, f, n]) => (
                  <tr key={name} className="last:[&>td]:border-b-0">
                    <Td>{name}</Td>
                    <Td><MI icon={p} color={p === "check" ? "green" : "amber"} /></Td>
                    <Td><MI icon={f} color={f === "check" ? "green" : "amber"} /></Td>
                    <Td><MI icon={n} color={n === "check" ? "green" : "amber"} /></Td>
                    <Td className="font-mono text-xs">voice·agent</Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Hint icon="visibility" className="mt-2.5">All imports publish as unassigned <b>Moments</b> — promote them into templates once trusted.</Hint>
        </>
      )}

      {step === 3 && (
        <div className="py-2 text-center">
          <div className="mx-auto mb-3.5 grid size-14 place-items-center rounded-2xl bg-wash text-table-purple"><Icon name="visibility" size={28} /></div>
          <div className="text-base font-bold text-title">Publish 143 detectors as Moments</div>
          <p className="mx-auto mt-2 max-w-[400px] text-[13px] leading-relaxed text-body">They start observing immediately, unscored. Promote any of them to a scored checkpoint whenever you trust the fire rate.</p>
        </div>
      )}
    </Modal>
  );
}
