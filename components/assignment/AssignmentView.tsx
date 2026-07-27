"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { PageHead } from "@/components/ui/PageHead";
import { Chip } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";
import { Hint, TableCard, Th, Td } from "@/components/ui/blocks";
import { Modal, Field, Select, TextInput } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { clsx } from "@/lib/clsx";
import { ASSIGNMENTS_LIST, type Assignment, type AssignmentStatus } from "@/lib/data/assignments";
import { ALL_TEMPLATE_NAMES } from "@/lib/data/quality-config";
import { BATCHES } from "@/lib/data/batches";
import type { ChipTone } from "@/lib/format";

const STATUS_META: Record<AssignmentStatus, [ChipTone, string]> = {
  processing: ["blue", "Processing"],
  completed: ["green", "Completed"],
};

const PAGE_SIZE = 10;

function FilterPill({
  active,
  icon,
  label,
  onClick,
}: {
  active: boolean;
  icon: string;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={clsx(
        "inline-flex h-[30px] items-center gap-1.5 rounded-lg px-[11px] text-[12.5px] font-semibold transition-colors",
        active ? "bg-[#27292b] text-white shadow-e2" : "bg-[#f7f7f8] text-[#181a1b] hover:bg-[#e8e8e8]",
      )}
    >
      <Icon name={icon} size={16} />
      {label}
    </button>
  );
}

function RowMenu({
  onEdit,
  onComplete,
  onArchive,
  completeDisabled,
}: {
  onEdit: () => void;
  onComplete: () => void;
  onArchive: () => void;
  completeDisabled: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("click", onDoc);
    return () => document.removeEventListener("click", onDoc);
  }, [open]);

  return (
    <div className="relative inline-block" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="grid size-8 place-items-center rounded-lg text-faint hover:bg-muted"
      >
        <Icon name="more_vert" size={18} />
      </button>
      {open && (
        <div className="absolute right-0 z-40 mt-1 w-44 rounded-xl border border-border bg-white p-1 shadow-pop">
          <button
            onClick={() => { setOpen(false); onEdit(); }}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium text-title hover:bg-muted"
          >
            <Icon name="edit" size={15} />Edit
          </button>
          <button
            disabled={completeDisabled}
            onClick={() => { setOpen(false); onComplete(); }}
            className={clsx(
              "flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium hover:bg-muted",
              completeDisabled ? "cursor-not-allowed text-faint opacity-50" : "text-title",
            )}
          >
            <Icon name="check_circle" size={15} />Mark complete
          </button>
          <button
            onClick={() => { setOpen(false); onArchive(); }}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium text-red-fg hover:bg-red-bg"
          >
            <Icon name="archive" size={15} />Archive
          </button>
        </div>
      )}
    </div>
  );
}

export function AssignmentView() {
  const toast = useToast();
  const [rows, setRows] = useState<Assignment[]>(ASSIGNMENTS_LIST);

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<AssignmentStatus | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(1);

  const [modalMode, setModalMode] = useState<"create" | "edit" | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [template, setTemplate] = useState(ALL_TEMPLATE_NAMES[0]);
  const [batch, setBatch] = useState(BATCHES[0].name);

  useEffect(() => {
    if (!filterOpen) return;
    function onDoc(e: MouseEvent) {
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) setFilterOpen(false);
    }
    document.addEventListener("click", onDoc);
    return () => document.removeEventListener("click", onDoc);
  }, [filterOpen]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((a) => {
      if (a.archived) return false;
      if (statusFilter && a.status !== statusFilter) return false;
      if (q && !(a.id + a.name + a.template + a.batchName).toLowerCase().includes(q)) return false;
      return true;
    });
  }, [rows, query, statusFilter]);

  const [prevFilters, setPrevFilters] = useState({ query, statusFilter });
  if (prevFilters.query !== query || prevFilters.statusFilter !== statusFilter) {
    setPrevFilters({ query, statusFilter });
    setPage(1);
  }

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageClamped = Math.min(page, totalPages);
  const paged = filtered.slice((pageClamped - 1) * PAGE_SIZE, pageClamped * PAGE_SIZE);

  function openCreate() {
    setModalMode("create");
    setEditingId(null);
    setName("");
    setTemplate(ALL_TEMPLATE_NAMES[0]);
    setBatch(BATCHES[0].name);
  }

  function openEdit(a: Assignment) {
    setModalMode("edit");
    setEditingId(a.id);
    setName(a.name);
    setTemplate(a.template);
    setBatch(a.batchName);
  }

  function saveModal() {
    if (modalMode === "edit" && editingId) {
      setRows((rs) => rs.map((r) => (r.id === editingId ? { ...r, name, template, batchName: batch } : r)));
      toast("Assignment updated (prototype)", "edit");
    } else {
      toast(`Assignment created — evaluating "${batch}" with ${template} (prototype)`, "play_circle");
    }
    setModalMode(null);
  }

  function markComplete(id: string) {
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, status: "completed" } : r)));
    toast("Assignment marked complete (prototype)", "check_circle");
  }

  function archive(id: string) {
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, archived: true } : r)));
    toast("Assignment archived (prototype)", "archive");
  }

  return (
    <>
      <PageHead
        title="Assignment"
        sub="Point a template at a batch to evaluate it — the only trigger for evaluation."
      />
      <Hint icon="assignment_turned_in" className="mb-3.5">
        An <b>assignment</b> = name + template + batch. Creating one evaluates that batch. Results land in <b>Interactions</b>, filterable by assignment.
      </Hint>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="mr-auto flex h-10 w-full max-w-[280px] flex-[0_0_280px] items-center gap-2 rounded-[10px] border border-navy/10 bg-white px-3 text-muted-fg">
          <Icon name="search" size={19} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, ID, template…"
            className="flex-1 border-none bg-transparent text-[13px] text-fg outline-none placeholder:text-placeholder"
          />
        </div>

        <div className="relative" ref={filterRef}>
          <button
            onClick={() => setFilterOpen((o) => !o)}
            className={clsx(
              "inline-flex h-[34px] items-center gap-1.5 rounded-lg px-3 text-[13px] font-semibold transition-colors",
              filterOpen ? "bg-navy text-white" : "bg-secondary text-[#121024]",
            )}
          >
            <Icon name="tune" size={16} />
            Filter
            {statusFilter && (
              <span
                className={clsx(
                  "grid size-[18px] place-items-center rounded-full text-[10px] font-bold",
                  filterOpen ? "bg-white text-navy" : "bg-navy text-white",
                )}
              >
                1
              </span>
            )}
          </button>

          {filterOpen && (
            <div className="absolute right-0 z-40 mt-2 w-[220px] rounded-2xl border border-border bg-white p-4 shadow-pop">
              <div className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.04em] text-body">Status</div>
              <div className="flex flex-wrap gap-1.5">
                <FilterPill
                  active={statusFilter === "processing"}
                  icon="autorenew"
                  label="Processing"
                  onClick={() => setStatusFilter((s) => (s === "processing" ? null : "processing"))}
                />
                <FilterPill
                  active={statusFilter === "completed"}
                  icon="check_circle"
                  label="Completed"
                  onClick={() => setStatusFilter((s) => (s === "completed" ? null : "completed"))}
                />
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-divider pt-3">
                <button onClick={() => setStatusFilter(null)} className="text-[13px] font-medium text-primary hover:underline">
                  Clear
                </button>
                <button
                  onClick={() => setFilterOpen(false)}
                  className="inline-flex h-[34px] items-center rounded-[10px] bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>

        <button
          onClick={openCreate}
          className="inline-flex h-[34px] items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover"
        >
          <Icon name="add" size={16} />New assignment
        </button>
      </div>

      <TableCard
        foot={
          <>
            <span>
              Showing <b>{paged.length ? (pageClamped - 1) * PAGE_SIZE + 1 : 0}–{(pageClamped - 1) * PAGE_SIZE + paged.length}</b> of {filtered.length}
            </span>
            <div className="flex gap-1">
              <button
                disabled={pageClamped === 1}
                onClick={() => setPage(pageClamped - 1)}
                className={clsx("grid h-7 min-w-7 place-items-center rounded-md px-2 text-xs", pageClamped === 1 ? "text-faint opacity-50" : "text-body hover:bg-muted")}
              >
                ‹
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={clsx("grid h-7 min-w-7 place-items-center rounded-md px-2 text-xs", p === pageClamped ? "bg-navy font-bold text-white" : "text-body hover:bg-muted")}
                >
                  {p}
                </button>
              ))}
              <button
                disabled={pageClamped === totalPages}
                onClick={() => setPage(pageClamped + 1)}
                className={clsx("grid h-7 min-w-7 place-items-center rounded-md px-2 text-xs", pageClamped === totalPages ? "text-faint opacity-50" : "text-body hover:bg-muted")}
              >
                ›
              </button>
            </div>
          </>
        }
      >
        <table className="w-full border-collapse text-left">
          <thead>
            <tr>{["#", "Assignment", "Created", "Template", "Batch", "Results", "Status", "Action"].map((h) => <Th key={h}>{h}</Th>)}</tr>
          </thead>
          <tbody>
            {paged.map((a, idx) => {
              const st = STATUS_META[a.status];
              return (
                <tr key={a.id} className="last:[&>td]:border-b-0">
                  <Td className="text-center text-xs font-semibold text-faint">{(pageClamped - 1) * PAGE_SIZE + idx + 1}</Td>
                  <Td>
                    <b className="text-title">{a.name}</b>
                    <div className="font-mono text-[11px] text-faint">{a.id}</div>
                  </Td>
                  <Td className="whitespace-nowrap text-[12.5px] text-body">{a.created}</Td>
                  <Td><Chip className="font-medium">{a.template}</Chip></Td>
                  <Td className="text-[12.5px] text-title">{a.batchName}</Td>
                  <Td className="whitespace-nowrap text-[11.5px]">
                    {a.evaluated + a.notEval + a.failed === 0 ? (
                      <span className="text-faint">not started</span>
                    ) : (
                      <><span className="text-green-fg">{a.evaluated.toLocaleString()} ✓</span> · <span className="text-neutral-fg">{a.notEval} n/e</span> · <span className="text-red-fg">{a.failed} ✗</span></>
                    )}
                  </Td>
                  <Td><Chip tone={st[0]}>{st[1]}</Chip></Td>
                  <Td>
                    <RowMenu
                      onEdit={() => openEdit(a)}
                      onComplete={() => markComplete(a.id)}
                      onArchive={() => archive(a.id)}
                      completeDisabled={a.status === "completed"}
                    />
                  </Td>
                </tr>
              );
            })}
            {paged.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-16 text-center text-sm text-faint">
                  No assignments match these filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </TableCard>

      {modalMode && (
        <Modal
          title={modalMode === "edit" ? "Edit assignment" : "New assignment"}
          onClose={() => setModalMode(null)}
          footer={
            <>
              <button onClick={() => setModalMode(null)} className="inline-flex h-[34px] items-center rounded-lg border border-border bg-white px-3 text-xs font-bold text-navy hover:bg-muted">Cancel</button>
              <button
                onClick={saveModal}
                className="inline-flex h-[34px] items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover"
              >
                <Icon name={modalMode === "edit" ? "save" : "play_arrow"} size={16} />
                {modalMode === "edit" ? "Save changes" : "Create assignment"}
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
