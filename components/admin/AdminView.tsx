"use client";

import { useState } from "react";
import { PageHead } from "@/components/ui/PageHead";
import { Chip } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";
import { SubTabs, type TabDef } from "@/components/ui/SubTabs";
import { Hint, Switch, TableCard, Th, Td } from "@/components/ui/blocks";
import { Modal, Field, Select, TextInput } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import type { ChipTone } from "@/lib/format";
import {
  USERS, ROLE_TONE, INTEGRATIONS, ALERT_RULES, AUDIT_LOG,
  ACCESS_ROLES, ACCESS_CAPS, PII_LEVELS, PII_TONE,
  type User, type AccessRole,
} from "@/lib/data/admin";
import { SOURCES } from "@/lib/data/ingestion";

const TABS: TabDef[] = [
  { id: "connections", label: "Connections", icon: "cable" },
  { id: "users", label: "Users & roles", icon: "group" },
  { id: "access", label: "User access", icon: "admin_panel_settings" },
  { id: "integrations", label: "Integrations", icon: "hub" },
  { id: "notifications", label: "Notifications", icon: "notifications" },
  { id: "audit", label: "Audit log", icon: "history_edu" },
];

const USER_STATUS: Record<User["status"], [ChipTone, string]> = {
  active: ["green", "Active"], invited: ["amber", "Invited"], suspended: ["red", "Suspended"],
};

const SRC_STATUS: Record<string, [ChipTone, string, string]> = {
  connected: ["green", "Connected", "cloud_done"],
  degraded: ["amber", "Degraded", "cloud_queue"],
  error: ["red", "Error", "cloud_off"],
};
const SRC_DOT: Record<string, string> = { connected: "bg-green-fg", degraded: "bg-amber-fg", error: "bg-red-fg" };

export function AdminView() {
  const [tab, setTab] = useState("connections");
  return (
    <>
      <PageHead title="Admin" sub="Connections, users, integrations, policies, and the audit trail" />
      <SubTabs tabs={TABS} active={tab} onChange={setTab} />
      {tab === "connections" && <Connections />}
      {tab === "users" && <Users />}
      {tab === "access" && <UserAccess />}
      {tab === "integrations" && <Integrations />}
      {tab === "notifications" && <Notifications />}
      {tab === "audit" && <Audit />}
    </>
  );
}

function Avatar({ name, className }: { name: string; className?: string }) {
  return (
    <div className={`grid size-9 shrink-0 place-items-center rounded-full bg-navy text-[12px] font-bold text-white ${className || ""}`}>
      {name.split(" ").map((x) => x[0]).slice(0, 2).join("")}
    </div>
  );
}

function Connections() {
  const toast = useToast();
  return (
    <>
      <Hint icon="cable" className="mb-3.5">Connect dialers, cloud telephony, and bot platforms. Connecting only <b>brings data in</b> — evaluation happens later, when you assign a template to a batch.</Hint>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {SOURCES.map((s) => {
          const st = SRC_STATUS[s.status];
          return (
            <div key={s.name} className="flex flex-col gap-3 rounded-2xl border border-border bg-white p-4 shadow-e1">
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
              {s.detail && <Hint icon="info" tone={s.status === "error" ? "red" : "amber"}>{s.detail}</Hint>}
              <div className="flex gap-2">
                {s.status === "error" ? (
                  <button onClick={() => toast("Reconnecting source (prototype)", "sync")} className="inline-flex h-[34px] items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover"><Icon name="sync" size={16} />Reconnect</button>
                ) : (
                  <button onClick={() => toast(`Syncing ${s.name} (prototype)`, "sync")} className="inline-flex h-[34px] items-center gap-1.5 rounded-lg border border-border bg-white px-3 text-xs font-bold text-navy hover:bg-muted"><Icon name="sync" size={16} />Sync now</button>
                )}
                <button onClick={() => toast("Connection test passed (prototype)", "check_circle")} className="inline-flex h-[34px] items-center gap-1.5 rounded-lg border border-border bg-white px-3 text-xs font-bold text-navy hover:bg-muted"><Icon name="wifi_tethering" size={16} />Test</button>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

function Users() {
  const toast = useToast();
  const [q, setQ] = useState("");
  const [invite, setInvite] = useState(false);
  const rows = USERS.filter((u) => (u.name + u.email + u.role).toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-10 w-full max-w-[260px] items-center gap-2 rounded-[10px] border border-navy/10 bg-white px-3 text-muted-fg">
          <Icon name="search" size={19} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search users…" className="flex-1 border-none bg-transparent text-[13px] text-fg outline-none placeholder:text-placeholder" />
        </div>
        <div className="flex-1" />
        <button onClick={() => setInvite(true)} className="inline-flex h-[34px] items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover"><Icon name="person_add" size={16} />Invite user</button>
      </div>
      <TableCard foot={<span><b>{USERS.length}</b> users · {USERS.filter((u) => u.status === "active").length} active</span>}>
        <table className="w-full border-collapse text-left">
          <thead><tr>{["User", "Role", "Teams", "Status", "Last active"].map((h) => <Th key={h}>{h}</Th>)}</tr></thead>
          <tbody>
            {rows.map((u) => (
              <tr key={u.email} onClick={() => toast(`Manage ${u.name} — role & permissions (prototype)`, "manage_accounts")} className="cursor-pointer last:[&>td]:border-b-0 hover:bg-purple-bg">
                <Td>
                  <div className="flex items-center gap-2.5">
                    <Avatar name={u.name} />
                    <div><div className="font-semibold text-title">{u.name}</div><div className="text-[11.5px] text-faint">{u.email}</div></div>
                  </div>
                </Td>
                <Td><Chip tone={ROLE_TONE[u.role] || "neutral"}>{u.role}</Chip></Td>
                <Td className="text-[12.5px] text-title">{u.teams}</Td>
                <Td><Chip tone={USER_STATUS[u.status][0]}>{USER_STATUS[u.status][1]}</Chip></Td>
                <Td className="text-xs text-body">{u.last}</Td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableCard>
      {invite && (
        <Modal title="Invite user" onClose={() => setInvite(false)}
          footer={<>
            <button onClick={() => setInvite(false)} className="inline-flex h-[34px] items-center rounded-lg border border-border bg-white px-3 text-xs font-bold text-navy hover:bg-muted">Cancel</button>
            <button onClick={() => { setInvite(false); toast("Invitation sent (prototype)", "mail"); }} className="inline-flex h-[34px] items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover"><Icon name="send" size={16} />Send invite</button>
          </>}>
          <Field label="Email"><TextInput placeholder="name@company.com" /></Field>
          <Field label="Role"><Select options={["Auditor", "Senior Auditor", "QA Manager", "Tenant Admin", "Exec (read-only)"]} /></Field>
          <Field label="Teams"><Select options={["All teams", "Collections", "Sales", "Support"]} /></Field>
        </Modal>
      )}
    </>
  );
}

const NEW_ROLE: AccessRole = { role: "", pii: "Masked", caps: [] };

function UserAccess() {
  const toast = useToast();
  const [roles, setRoles] = useState<AccessRole[]>(() => ACCESS_ROLES.map((r) => ({ ...r, caps: [...r.caps] })));
  const [edit, setEdit] = useState<number | "new" | null>(null);

  return (
    <>
      <Hint icon="policy" className="mb-3.5">
        Access is <b>role-based</b> and bound by your data-governance policy. What each role can see and do with interaction data — recordings, PII, exports, deletion — is enforced per role and written to the <b>audit log</b>.
      </Hint>
      <div className="mb-4 flex items-center justify-end">
        <button onClick={() => setEdit("new")} className="inline-flex h-[34px] items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover"><Icon name="add" size={16} />Add role</button>
      </div>
      <TableCard foot={<span><b>{roles.length}</b> roles · policy enforced on every interaction</span>}>
        <table className="w-full border-collapse text-left">
          <thead><tr>{["Role", "PII visibility", "Capabilities", ""].map((h) => <Th key={h}>{h}</Th>)}</tr></thead>
          <tbody>
            {roles.map((r, i) => (
              <tr key={r.role} className="last:[&>td]:border-b-0 hover:bg-purple-bg/50">
                <Td><Chip tone={ROLE_TONE[r.role] || "neutral"}>{r.role}</Chip></Td>
                <Td><Chip tone={PII_TONE[r.pii]} icon="shield_person">{r.pii}</Chip></Td>
                <Td>
                  <div className="flex flex-wrap gap-1">
                    {ACCESS_CAPS.filter((c) => r.caps.includes(c.id)).map((c) => (
                      <span key={c.id} title={c.label} className="inline-flex items-center gap-1 rounded-md bg-wash px-1.5 py-0.5 text-[11px] font-medium text-table-purple">
                        <Icon name={c.icon} size={13} />{c.label}
                      </span>
                    ))}
                    {r.caps.length === 0 && <span className="text-[12px] text-faint">No capabilities</span>}
                  </div>
                </Td>
                <Td>
                  <div className="flex items-center justify-end gap-2">
                    <button onClick={() => setEdit(i)} className="inline-flex h-[30px] items-center gap-1.5 rounded-lg border border-border bg-white px-3 text-xs font-bold text-navy hover:bg-muted"><Icon name="tune" size={15} />Edit access</button>
                    <button onClick={() => { const name = r.role; setRoles((rs) => rs.filter((_, idx) => idx !== i)); toast(`Role "${name}" deleted (prototype)`, "delete"); }} title="Delete role" className="grid size-[30px] place-items-center rounded-lg border border-border text-red-fg hover:bg-red-bg"><Icon name="delete" size={16} /></button>
                  </div>
                </Td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableCard>
      {edit !== null && (
        <AccessEditor
          role={edit === "new" ? NEW_ROLE : roles[edit]}
          isNew={edit === "new"}
          onClose={() => setEdit(null)}
          onSave={(next) => {
            if (edit === "new") {
              setRoles((rs) => [...rs, next]);
              toast(`Role "${next.role}" created (prototype)`, "shield_person");
            } else {
              setRoles((rs) => rs.map((r, idx) => (idx === edit ? next : r)));
              toast(`Access policy for ${next.role} updated (prototype)`, "shield_person");
            }
            setEdit(null);
          }}
        />
      )}
    </>
  );
}

function AccessEditor({ role, isNew, onClose, onSave }: { role: AccessRole; isNew?: boolean; onClose: () => void; onSave: (r: AccessRole) => void }) {
  const [draft, setDraft] = useState<AccessRole>(() => ({ ...role, caps: [...role.caps] }));
  const setCap = (id: string, on: boolean) =>
    setDraft((d) => ({ ...d, caps: on ? [...new Set([...d.caps, id])] : d.caps.filter((x) => x !== id) }));
  const canSave = draft.role.trim().length > 0;

  return (
    <Modal title={<><Icon name="admin_panel_settings" size={18} />{isNew ? "Add role" : `Edit access — ${role.role}`}</>} onClose={onClose} maxWidth={560}
      footer={<>
        <button onClick={onClose} className="inline-flex h-[34px] items-center rounded-lg border border-border bg-white px-3 text-xs font-bold text-navy hover:bg-muted">Cancel</button>
        <button onClick={() => onSave({ ...draft, role: draft.role.trim() })} disabled={!canSave} className="inline-flex h-[34px] items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover disabled:opacity-50"><Icon name="check" size={16} />{isNew ? "Create role" : "Save policy"}</button>
      </>}>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="Role name">
          <TextInput placeholder="e.g. Compliance Reviewer" value={draft.role} onChange={(e) => setDraft((d) => ({ ...d, role: e.target.value }))} />
        </Field>
        <Field label="PII visibility"><Select options={PII_LEVELS} value={draft.pii} onChange={(e) => setDraft((d) => ({ ...d, pii: e.target.value as AccessRole["pii"] }))} /></Field>
      </div>
      <Hint icon="visibility_off" tone="amber">PII visibility controls whether customer identifiers appear <b>Full</b>, <b>Masked</b>, or <b>Redacted</b> in recordings and transcripts for this role.</Hint>
      <div className="mb-2 mt-4 text-[11px] font-bold uppercase tracking-[0.06em] text-faint">Capabilities</div>
      <div className="divide-y divide-divider rounded-xl border border-border">
        {ACCESS_CAPS.map((c) => (
          <div key={c.id} className="flex items-center gap-3 px-3 py-2.5">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-wash text-table-purple"><Icon name={c.icon} size={17} /></span>
            <span className="flex-1 text-[13px] font-medium text-title">{c.label}</span>
            {c.gov && <span className="rounded border border-amber-bd bg-amber-bg px-1.5 py-px text-[9px] font-bold uppercase text-amber-fg">Governed</span>}
            <Switch defaultOn={draft.caps.includes(c.id)} onChange={(on) => setCap(c.id, on)} />
          </div>
        ))}
      </div>
    </Modal>
  );
}

function Integrations() {
  const toast = useToast();
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
      {INTEGRATIONS.map((it) => {
        const connected = it.status === "connected";
        return (
          <div key={it.name} className="flex flex-col gap-3 rounded-2xl border border-border bg-white p-4 shadow-e1">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="grid size-9 place-items-center rounded-[10px] bg-wash text-table-purple"><Icon name={it.icon} size={20} /></div>
                <div><div className="text-[14px] font-bold text-title">{it.name}</div><div className="mt-0.5 max-w-[210px] text-xs text-body">{it.desc}</div></div>
              </div>
              {connected ? <Chip tone="green">Connected</Chip> : <Chip>Not connected</Chip>}
            </div>
            <div className="flex items-center justify-between">
              {connected ? <Switch defaultOn={it.on} label onChange={(v) => toast(`${it.name} ${v ? "enabled" : "disabled"} (prototype)`, "tune")} /> : <span />}
              {connected ? (
                <button onClick={() => toast(`Configure ${it.name} (prototype)`, "settings")} className="inline-flex h-[34px] items-center gap-1.5 rounded-lg border border-border bg-white px-3 text-xs font-bold text-navy hover:bg-muted"><Icon name="settings" size={16} />Configure</button>
              ) : (
                <button onClick={() => toast(`Connecting ${it.name} (prototype)`, "link")} className="inline-flex h-[34px] items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover"><Icon name="add_link" size={16} />Connect</button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Notifications() {
  const toast = useToast();
  const chIcon: Record<string, string> = { Slack: "forum", Email: "mail", Webhook: "webhook" };
  return (
    <>
      <Hint icon="notifications" className="mb-3.5">Route platform events to the right people and channels.</Hint>
      <TableCard>
        <table className="w-full border-collapse text-left">
          <thead><tr>{["Event", "Channels", "Recipients", "Enabled"].map((h) => <Th key={h}>{h}</Th>)}</tr></thead>
          <tbody>
            {ALERT_RULES.map((a) => (
              <tr key={a.event} className="last:[&>td]:border-b-0">
                <Td className="text-[13px] font-semibold text-title">{a.event}</Td>
                <Td>
                  <div className="flex gap-1">
                    {a.channel.map((ch) => (
                      <span key={ch} className="inline-flex items-center gap-1 rounded-[6px] bg-[#f3effb] px-1.5 py-0.5 text-[11px] font-semibold text-[#57329a]"><Icon name={chIcon[ch] || "tag"} size={13} />{ch}</span>
                    ))}
                  </div>
                </Td>
                <Td className="text-[12.5px] text-body">{a.to}</Td>
                <Td><Switch defaultOn={a.on} onChange={(v) => toast(`"${a.event}" alerts ${v ? "on" : "off"} (prototype)`, "notifications")} /></Td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableCard>
    </>
  );
}

function Audit() {
  const toast = useToast();
  return (
    <>
      <Hint icon="verified_user" className="mb-3.5"><b>Append-only · tamper-evident.</b> Every entry is hash-chained; the chain is <b>verified</b>. Entries cannot be edited or deleted.</Hint>
      <TableCard title="Audit log" action={<button onClick={() => toast("Exported audit log (prototype)", "download")} className="inline-flex h-[30px] items-center gap-1.5 rounded-lg border border-border bg-white px-3 text-xs font-bold text-navy hover:bg-muted"><Icon name="download" size={15} />Export</button>}>
        <table className="w-full border-collapse text-left">
          <thead><tr>{["Actor", "Action", "Target", "When", "Source"].map((h) => <Th key={h}>{h}</Th>)}</tr></thead>
          <tbody>
            {AUDIT_LOG.map((e, i) => (
              <tr key={i} className="last:[&>td]:border-b-0">
                <Td className="text-[13px] font-semibold text-title">{e.actor === "System" ? <Chip icon="smart_toy">System</Chip> : e.actor}</Td>
                <Td className="text-[12.5px] text-title">{e.action}</Td>
                <Td className="font-mono text-xs text-body">{e.target}</Td>
                <Td className="whitespace-nowrap text-xs text-faint">{e.when}</Td>
                <Td className="font-mono text-[11.5px] text-faint">{e.ip}</Td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableCard>
    </>
  );
}
