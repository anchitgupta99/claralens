"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { Chip } from "@/components/ui/Chip";
import { useToast } from "@/components/ui/Toast";
import { TableCard, Th, Td } from "@/components/ui/blocks";
import { ScopeBadges } from "@/components/quality/bits";
import {
  TEMPLATES, PREBUILT_TEMPLATES, templateParamCount, templateCpCount,
  cloneTemplate, newTemplate, type Template,
} from "@/lib/data/templates";

export function TemplateLibrary({ onEdit }: { onEdit: (t: Template) => void }) {
  const [q, setQ] = useState("");
  const match = (t: Template) => t.name.toLowerCase().includes(q.toLowerCase());

  return (
    <>
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-10 w-full max-w-[260px] items-center gap-2 rounded-[10px] border border-navy/10 bg-white px-3 text-muted-fg">
          <Icon name="search" size={19} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search templates…" className="flex-1 border-none bg-transparent text-[13px] text-fg outline-none placeholder:text-placeholder" />
        </div>
        <div className="flex-1" />
        <button onClick={() => onEdit(newTemplate())} className="inline-flex h-[34px] items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover"><Icon name="add" size={16} />New template</button>
      </div>

      <SectionLabel>Your templates</SectionLabel>
      <TemplateTable templates={TEMPLATES.filter(match)} onEdit={onEdit} />

      <SectionLabel className="mt-6">Prebuilt starters — clone to customize</SectionLabel>
      <TemplateTable templates={PREBUILT_TEMPLATES.filter(match)} prebuilt onEdit={onEdit} />
    </>
  );
}

function SectionLabel({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={`mb-2 text-[11px] font-bold uppercase tracking-[0.06em] text-faint ${className || ""}`}>{children}</div>;
}

function TemplateTable({ templates, prebuilt, onEdit }: { templates: Template[]; prebuilt?: boolean; onEdit: (t: Template) => void }) {
  return (
    <TableCard foot={<span>Showing <b>{templates.length}</b> template{templates.length !== 1 ? "s" : ""}</span>}>
      <table className="w-full border-collapse text-left">
        <thead>
          <tr>
            {["Template", "Scope", "Categories", "Parameters", "Checkpoints", "Usage", "Status", ""].map((h) => <Th key={h}>{h}</Th>)}
          </tr>
        </thead>
        <tbody>
          {templates.map((t) => <TemplateRow key={t.id} t={t} prebuilt={prebuilt} onEdit={onEdit} />)}
          {templates.length === 0 && (
            <tr><td colSpan={8} className="border-b border-divider px-4 py-6 text-center text-[12.5px] text-faint">No templates match your search.</td></tr>
          )}
        </tbody>
      </table>
    </TableCard>
  );
}

function TemplateRow({ t, prebuilt, onEdit }: { t: Template; prebuilt?: boolean; onEdit: (t: Template) => void }) {
  const toast = useToast();
  const used = (t.campaigns || 0) + (t.bots || 0);
  return (
    <tr className="last:[&>td]:border-b-0 hover:bg-purple-bg">
      <Td>
        <div className="font-semibold text-title">{t.name} <span className="font-mono font-medium text-faint">{t.ver}</span></div>
      </Td>
      <Td><ScopeBadges ch={t.ch} actor={t.actor} /></Td>
      <Td className="text-[12.5px] text-body">{t.tree.length}</Td>
      <Td className="text-[12.5px] text-body">{templateParamCount(t)}</Td>
      <Td className="text-[12.5px] text-body">{templateCpCount(t)}</Td>
      <Td className="whitespace-nowrap text-[11.5px] text-faint">
        {prebuilt ? "Ready to clone" : `${t.campaigns} campaign${t.campaigns !== 1 ? "s" : ""}${t.bots ? ` · ${t.bots} bot${t.bots !== 1 ? "s" : ""}` : ""}`}
      </Td>
      <Td>{prebuilt ? <Chip tone="purple">Prebuilt</Chip> : <Chip tone="green">Live</Chip>}</Td>
      <Td>
        <div className="flex flex-wrap justify-end gap-2">
          {prebuilt ? (
            <button onClick={() => onEdit(cloneTemplate(t))} className="inline-flex h-[30px] items-center gap-1.5 rounded-lg bg-navy px-2.5 text-xs font-bold text-white hover:bg-navy-hover"><Icon name="content_copy" size={15} />Clone</button>
          ) : (
            <>
              <button onClick={() => onEdit(t)} className="inline-flex h-[30px] items-center gap-1.5 rounded-lg border border-border bg-white px-2.5 text-xs font-bold text-navy hover:bg-muted"><Icon name="edit" size={15} />Edit</button>
              <button onClick={() => onEdit(cloneTemplate(t))} className="inline-flex h-[30px] items-center gap-1.5 rounded-lg border border-border bg-white px-2.5 text-xs font-bold text-navy hover:bg-muted"><Icon name="content_copy" size={15} />Clone</button>
              <button
                onClick={() => used > 0 ? toast(`Archive blocked — assigned to ${t.campaigns} campaign(s)${t.bots ? ` / ${t.bots} bot(s)` : ""}. Unassign first.`, "lock") : toast("Template archived (prototype)", "archive")}
                className={`inline-flex h-[30px] items-center gap-1.5 rounded-lg border border-border bg-white px-2.5 text-xs font-bold text-navy hover:bg-muted ${used > 0 ? "opacity-60" : ""}`}
              ><Icon name="archive" size={15} />Archive</button>
            </>
          )}
        </div>
      </Td>
    </tr>
  );
}
