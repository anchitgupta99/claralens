"use client";

import { useState } from "react";
import { PageHead } from "@/components/ui/PageHead";
import { Card, CardHead } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";
import { SubTabs, type TabDef } from "@/components/ui/SubTabs";
import { Hint, Switch, TableCard, Th, Td } from "@/components/ui/blocks";
import { Modal, Field, Select, TextInput } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import type { ChipTone } from "@/lib/format";
import {
  USERS, ROLE_TONE, INTEGRATIONS, ALERT_RULES, RETENTION, AUDIT_LOG, BRANDING,
  type User,
} from "@/lib/data/admin";
import { SOURCES } from "@/lib/data/ingestion";

const TABS: TabDef[] = [
  { id: "connections", label: "Connections", icon: "cable" },
  { id: "users", label: "Users & roles", icon: "group" },
  { id: "integrations", label: "Integrations", icon: "hub" },
  { id: "notifications", label: "Notifications", icon: "notifications" },
  { id: "retention", label: "Retention", icon: "schedule" },
  { id: "audit", label: "Audit log", icon: "history_edu" },
  { id: "branding", label: "Branding", icon: "palette" },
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
      {tab === "integrations" && <Integrations />}
      {tab === "notifications" && <Notifications />}
      {tab === "retention" && <Retention />}
      {tab === "audit" && <Audit />}
      {tab === "branding" && <Branding />}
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

function Retention() {
  const toast = useToast();
  const r = RETENTION;
  const rows: [string, string, React.ReactNode][] = [
    ["Call recordings", "Deleted after this period", <Select key="1" options={["90 days", "180 days", "365 days", "Retain indefinitely"]} defaultValue={r.recordings} className="max-w-[200px]" />],
    ["Transcripts", "Deleted after this period", <Select key="2" options={["180 days", "365 days", "730 days", "Retain indefinitely"]} defaultValue={r.transcripts} className="max-w-[200px]" />],
    ["Evaluations & scores", "Kept for trend + audit", <Select key="3" options={["Retained indefinitely", "730 days", "365 days"]} defaultValue={r.evaluations} className="max-w-[200px]" />],
    ["PII redaction", "Mask card/PAN/Aadhaar in transcripts", <Switch key="4" defaultOn={r.piiRedaction} label onChange={(v) => toast(`PII redaction ${v ? "on" : "off"} (prototype)`, "shield")} />],
    ["Right to erasure", "Honour customer deletion requests", <Switch key="5" defaultOn={r.rightToErasure} label onChange={(v) => toast(`Right to erasure ${v ? "on" : "off"} (prototype)`, "delete")} />],
  ];
  return (
    <Card className="max-w-[680px]">
      <CardHead title="Data retention policy" />
      <div>
        {rows.map(([label, sub, control]) => (
          <div key={label} className="flex items-center justify-between gap-4 border-t border-divider px-5 py-3.5">
            <div><div className="text-[13px] font-semibold text-title">{label}</div><div className="mt-px text-xs text-body">{sub}</div></div>
            {control}
          </div>
        ))}
      </div>
      <div className="flex justify-end border-t border-divider px-5 py-3.5">
        <button onClick={() => toast("Retention policy saved (prototype)", "save")} className="inline-flex h-[34px] items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover"><Icon name="save" size={16} />Save policy</button>
      </div>
    </Card>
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

function Branding() {
  const toast = useToast();
  const b = BRANDING;
  const [accent, setAccent] = useState(b.accent);
  return (
    <Card className="max-w-[680px]">
      <CardHead title="Branding" />
      <div className="px-5 py-5">
        <Field label="Product name"><TextInput defaultValue={b.product} /></Field>
        <Field label="Accent color">
          <div className="flex gap-2.5">
            {b.accents.map((col) => (
              <button key={col} onClick={() => setAccent(col)} className={`size-8 rounded-lg ${accent === col ? "ring-2 ring-navy ring-offset-2" : ""}`} style={{ background: col }} />
            ))}
          </div>
        </Field>
        <Field label="Logo">
          <div onClick={() => toast("Logo upload (prototype)", "image")} className="grid cursor-pointer place-items-center gap-1 rounded-xl border-2 border-dashed border-secondary bg-white/60 px-6 py-6 text-center text-[13px] font-medium text-body hover:bg-wash">
            <Icon name="add_photo_alternate" size={24} className="text-primary" />Upload logo (SVG / PNG)
          </div>
        </Field>
        <Field label="Preview">
          <div className="flex items-center gap-3 rounded-xl border border-border bg-wash p-4">
            <div className="size-9 rounded-[10px]" style={{ background: accent }} />
            <div className="flex-1">
              <div className="text-sm font-bold text-navy">{b.product}</div>
              <div className="text-[10px] uppercase tracking-[0.5px] text-faint">Quality Intelligence</div>
            </div>
            <button className="rounded-lg px-3 py-1.5 text-xs font-bold text-white" style={{ background: accent }}>Sample button</button>
          </div>
        </Field>
      </div>
      <div className="flex justify-end border-t border-divider px-5 py-3.5">
        <button onClick={() => toast("Branding saved (prototype)", "save")} className="inline-flex h-[34px] items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover"><Icon name="save" size={16} />Save branding</button>
      </div>
    </Card>
  );
}
