"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { PageHead } from "@/components/ui/PageHead";
import { Chip } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";
import { ChannelBadge } from "@/components/ui/Badges";
import { Hint, TableCard, Th, Td } from "@/components/ui/blocks";
import { Modal, Field, TextInput } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { clsx } from "@/lib/clsx";
import { BATCHES, type Batch } from "@/lib/data/batches";
import type { ChipTone } from "@/lib/format";

const ORIGIN_META: Record<Batch["origin"], [ChipTone, string, string]> = {
  fetch: ["blue", "Fetched", "cloud_download"],
  upload: ["purple", "Uploaded", "upload_file"],
};

const PAGE_SIZE = 10;

function RowMenu({ onEdit, onArchive }: { onEdit: () => void; onArchive: () => void }) {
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
    <div className="relative inline-block" ref={ref} onClick={(e) => e.stopPropagation()}>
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

export function BatchesView() {
  const router = useRouter();
  const toast = useToast();
  const [rows, setRows] = useState<Batch[]>(BATCHES);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const [modalMode, setModalMode] = useState<"create" | "edit" | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((b) => {
      if (b.archived) return false;
      if (q && !(b.id + b.name).toLowerCase().includes(q)) return false;
      return true;
    });
  }, [rows, query]);

  const [prevQuery, setPrevQuery] = useState(query);
  if (prevQuery !== query) {
    setPrevQuery(query);
    setPage(1);
  }

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageClamped = Math.min(page, totalPages);
  const paged = filtered.slice((pageClamped - 1) * PAGE_SIZE, pageClamped * PAGE_SIZE);

  function openCreate() {
    setModalMode("create");
    setEditingId(null);
    setName("");
  }

  function openEdit(b: Batch) {
    setModalMode("edit");
    setEditingId(b.id);
    setName(b.name);
  }

  function saveModal() {
    if (modalMode === "edit" && editingId) {
      setRows((rs) => rs.map((r) => (r.id === editingId ? { ...r, name } : r)));
      toast("Batch updated (prototype)", "edit");
      setModalMode(null);
    } else {
      setModalMode(null);
      toast(`Batch "${name || "Untitled"}" created — add data next (prototype)`, "dataset");
      router.push("/batches/BATCH-1042");
    }
  }

  function archive(id: string) {
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, archived: true } : r)));
    toast("Batch archived (prototype)", "archive");
  }

  return (
    <>
      <PageHead
        title="Batches"
        sub="Every set of interactions in Claralens — fetched from a connection or uploaded."
      />
      <Hint icon="dataset" className="mb-3.5">
        A <b>batch</b> is the unit of data you evaluate. Create one, then open it to populate it by <b>fetch</b> or <b>upload</b>. Assign a template to it on the <b>Assignment</b> page to score it.
      </Hint>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="mr-auto flex h-10 w-full max-w-[280px] flex-[0_0_280px] items-center gap-2 rounded-[10px] border border-navy/10 bg-white px-3 text-muted-fg">
          <Icon name="search" size={19} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, ID…"
            className="flex-1 border-none bg-transparent text-[13px] text-fg outline-none placeholder:text-placeholder"
          />
        </div>

        <button
          onClick={openCreate}
          className="inline-flex h-[34px] items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover"
        >
          <Icon name="add" size={16} />New batch
        </button>
      </div>

      <TableCard
        title="Batches"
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
          <thead><tr>{["#", "Batch", "Origin", "Contents", "Date range", "Created", "Assignment", "Action"].map((h) => <Th key={h}>{h}</Th>)}</tr></thead>
          <tbody>
            {paged.map((b, idx) => {
              const o = ORIGIN_META[b.origin];
              return (
                <tr key={b.id} onClick={() => router.push(`/batches/${b.id}`)} className="cursor-pointer last:[&>td]:border-b-0 hover:bg-purple-bg">
                  <Td className="text-center text-xs font-semibold text-faint">{(pageClamped - 1) * PAGE_SIZE + idx + 1}</Td>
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
                  <Td className="whitespace-nowrap text-[12.5px] text-body">{b.created}</Td>
                  <Td>{b.assignedTo ? <span className="text-[12.5px] text-title">{b.assignedTo}</span> : <Chip>Unassigned</Chip>}</Td>
                  <Td>
                    <RowMenu onEdit={() => openEdit(b)} onArchive={() => archive(b.id)} />
                  </Td>
                </tr>
              );
            })}
            {paged.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-16 text-center text-sm text-faint">
                  No batches match this search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </TableCard>

      {modalMode && (
        <Modal
          title={modalMode === "edit" ? "Edit batch" : "New batch"}
          onClose={() => setModalMode(null)}
          footer={
            <>
              <button onClick={() => setModalMode(null)} className="inline-flex h-[34px] items-center rounded-lg border border-border bg-white px-3 text-xs font-bold text-navy hover:bg-muted">Cancel</button>
              <button
                onClick={saveModal}
                className="inline-flex h-[34px] items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover"
              >
                <Icon name={modalMode === "edit" ? "save" : "arrow_forward"} size={16} />
                {modalMode === "edit" ? "Save changes" : "Create & add data"}
              </button>
            </>
          }
        >
          <Field label="Batch name"><TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. HDFC Collections · Aug voice" /></Field>
          {modalMode !== "edit" && <Hint>You&apos;ll choose <b>fetch</b> or <b>upload</b> to populate it on the next screen.</Hint>}
        </Modal>
      )}
    </>
  );
}
