"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardHead } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";
import { AreaChart } from "@/components/ui/AreaChart";
import { SubTabs, type TabDef } from "@/components/ui/SubTabs";
import { Hint, MiniMetric, TableCard, TrackRow, Th, Td } from "@/components/ui/blocks";
import { Modal, Field, Select, TextInput } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import {
  TENANTS, TENANT_STATUS, PLATFORM_HEALTH, GLOBAL_LIBRARY, SUPPORT_SESSIONS,
} from "@/lib/data/superadmin";

const TABS: TabDef[] = [
  { id: "tenants", label: "Tenants", icon: "apartment" },
  { id: "usage", label: "Usage & quota", icon: "data_usage" },
  { id: "library", label: "Global library", icon: "library_books" },
  { id: "health", label: "Platform health", icon: "monitor_heart" },
  { id: "support", label: "Support tools", icon: "support_agent" },
];

export function SuperadminView() {
  const router = useRouter();
  const [tab, setTab] = useState("tenants");
  return (
    <>
      {/* distinct navy platform banner */}
      <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl bg-navy px-5 py-3.5 text-white">
        <div className="flex items-center gap-3">
          <Icon name="admin_panel_settings" size={24} />
          <div>
            <div className="text-[15px] font-bold">Platform Superadmin</div>
            <div className="text-[11.5px] text-secondary">Separate shell · cross-tenant · every action is access-logged</div>
          </div>
        </div>
        <button onClick={() => router.push("/")} className="inline-flex h-[34px] items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3 text-xs font-bold text-white hover:bg-white/20"><Icon name="logout" size={16} />Exit to tenant app</button>
      </div>
      <SubTabs tabs={TABS} active={tab} onChange={setTab} />
      {tab === "tenants" && <Tenants />}
      {tab === "usage" && <Usage />}
      {tab === "library" && <GlobalLibrary />}
      {tab === "health" && <Health />}
      {tab === "support" && <Support />}
    </>
  );
}

function Tenants() {
  const toast = useToast();
  const [provision, setProvision] = useState(false);
  return (
    <>
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MiniMetric label="Tenants" value={TENANTS.length} sub="provisioned" />
        <MiniMetric label="Active" value={TENANTS.filter((t) => t.status === "active").length} sub="live" />
        <MiniMetric label="Provisioning" value={TENANTS.filter((t) => t.status === "provisioning").length} sub="onboarding" />
        <MiniMetric label="Platform volume" value="4.4M" sub="interactions / mo" />
      </div>
      <TableCard title="Tenants" action={<button onClick={() => setProvision(true)} className="inline-flex h-[30px] items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover"><Icon name="add_business" size={16} />Provision tenant</button>}>
        <table className="w-full border-collapse text-left">
          <thead><tr>{["Tenant", "Plan", "Volume", "Users", "Since", "Status"].map((h) => <Th key={h}>{h}</Th>)}</tr></thead>
          <tbody>
            {TENANTS.map((t) => (
              <tr key={t.name} onClick={() => toast(`Open ${t.name} tenant console (access-logged)`, "apartment")} className="cursor-pointer last:[&>td]:border-b-0 hover:bg-purple-bg">
                <Td>
                  <div className="flex items-center gap-2.5">
                    <div className="grid size-9 shrink-0 place-items-center rounded-full bg-navy text-[12px] font-bold text-white">{t.name.split(" ").map((x) => x[0]).slice(0, 2).join("")}</div>
                    <div className="font-semibold text-title">{t.name}</div>
                  </div>
                </Td>
                <Td><Chip tone={t.plan === "Enterprise" ? "purple" : "blue"}>{t.plan}</Chip></Td>
                <Td className="font-mono text-[12.5px] text-title">{t.vol}</Td>
                <Td className="font-semibold text-title">{t.users}</Td>
                <Td className="text-xs text-body">{t.since}</Td>
                <Td><Chip tone={TENANT_STATUS[t.status][0]}>{TENANT_STATUS[t.status][1]}</Chip></Td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableCard>
      {provision && (
        <Modal title="Provision new tenant" onClose={() => setProvision(false)}
          footer={<>
            <button onClick={() => setProvision(false)} className="inline-flex h-[34px] items-center rounded-lg border border-border bg-white px-3 text-xs font-bold text-navy hover:bg-muted">Cancel</button>
            <button onClick={() => { setProvision(false); toast("Tenant provisioning started (prototype)", "add_business"); }} className="inline-flex h-[34px] items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover"><Icon name="check" size={16} />Provision</button>
          </>}>
          <Field label="Tenant name"><TextInput placeholder="e.g. Axis Bank" /></Field>
          <Field label="Plan"><Select options={["Enterprise", "Growth", "Trial"]} /></Field>
          <Field label="Monthly quota"><Select options={["1M interactions", "500K interactions", "250K interactions"]} /></Field>
          <Hint icon="library_books">Seeds the tenant with the global template + detector library.</Hint>
        </Modal>
      )}
    </>
  );
}

function Usage() {
  return (
    <>
      <Hint icon="data_usage" className="mb-3.5">Monthly interaction usage against each tenant&apos;s quota. Bars turn red as they approach the cap.</Hint>
      <Card>
        <CardHead title="Usage vs. quota — this month" />
        <div className="pb-3">
          {TENANTS.filter((t) => t.usage > 0).map((t) => {
            const col = t.usage >= 90 ? "#dc3545" : t.usage >= 75 ? "#c2750a" : "#28a745";
            return <TrackRow key={t.name} name={t.name} pct={t.usage} fillColor={col} score={`${t.usage}%`} scoreColor={col} vol={t.vol} />;
          })}
        </div>
      </Card>
    </>
  );
}

function GlobalLibrary() {
  const toast = useToast();
  const g = GLOBAL_LIBRARY;
  const cards: [string, number, string, string][] = [
    ["Global templates", g.templates, "description", "Prebuilt scorecards by industry & channel"],
    ["Global detectors", g.detectors, "sensors", "Shared rule + AI detector catalogue"],
    ["Global dictionaries", g.dictionaries, "menu_book", g.languages],
  ];
  return (
    <>
      <Hint icon="library_books" className="mb-3.5">Global assets seeded into every tenant as starters. Tenants clone and customise; they never edit the global originals.</Hint>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {cards.map(([lab, val, ic, sub]) => (
          <div key={lab} className="flex flex-col gap-3 rounded-2xl border border-border bg-white p-4 shadow-e1">
            <div className="flex items-center gap-2.5">
              <div className="grid size-9 place-items-center rounded-[10px] bg-wash text-table-purple"><Icon name={ic} size={20} /></div>
              <div><div className="text-[14px] font-bold text-title">{lab}</div><div className="mt-0.5 max-w-[210px] text-xs text-body">{sub}</div></div>
            </div>
            <div className="text-[32px] font-bold tracking-[-1px] text-title">{val}</div>
            <button onClick={() => toast(`Manage ${lab.toLowerCase()} (prototype)`, "settings")} className="inline-flex h-[34px] w-fit items-center gap-1.5 rounded-lg border border-border bg-white px-3 text-xs font-bold text-navy hover:bg-muted"><Icon name="settings" size={16} />Manage</button>
          </div>
        ))}
      </div>
    </>
  );
}

function Health() {
  const p = PLATFORM_HEALTH;
  return (
    <>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {p.services.map((s) => {
          const ok = s.status === "operational";
          return (
            <div key={s.name} className="flex flex-col gap-2 rounded-2xl border border-border bg-white p-4 shadow-e1">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5"><span className={`size-2.5 rounded-full ${ok ? "bg-green-fg" : "bg-amber-fg"}`} /><div className="text-[14px] font-bold text-title">{s.name}</div></div>
                {ok ? <Chip tone="green">Operational</Chip> : <Chip tone="amber">Degraded</Chip>}
              </div>
              <div className="text-xs text-body">Uptime {s.uptime}</div>
              {s.note && <Hint icon="info" tone="amber">{s.note}</Hint>}
            </div>
          );
        })}
      </div>
      <Card className="mt-4">
        <CardHead title="Platform throughput — K evaluations / hr" />
        <div className="px-5 pb-5 pt-3"><AreaChart data={p.throughput} width={860} height={140} stroke="#6366f1" fill="rgba(99,102,241,.12)" /></div>
      </Card>
      <Card className="mt-4">
        <CardHead title="Incidents" />
        <div>
          {p.incidents.map((i) => (
            <div key={i.title} className="flex items-center gap-3 border-t border-divider px-5 py-3 first:border-none">
              <Chip tone={i.sev === "resolved" ? "green" : "amber"}>{i.sev === "resolved" ? "Resolved" : "Minor"}</Chip>
              <div className="flex-1"><div className="text-[13px] font-semibold text-title">{i.title}</div><div className="text-[11.5px] text-body">{i.when}</div></div>
              <span className="text-xs text-body">{i.status}</span>
            </div>
          ))}
        </div>
      </Card>
    </>
  );
}

function Support() {
  const toast = useToast();
  const [start, setStart] = useState(false);
  return (
    <>
      <div className="mb-3.5"><Hint icon="gpp_maybe" tone="amber"><b>Cross-tenant access is always access-logged.</b> Every session below is recorded in the tenant&apos;s audit log and here.</Hint></div>
      <TableCard title="Support access sessions" action={<button onClick={() => setStart(true)} className="inline-flex h-[30px] items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover"><Icon name="vpn_key" size={16} />Start support session</button>}>
        <table className="w-full border-collapse text-left">
          <thead><tr>{["Engineer", "Tenant", "Reason", "When", "Status"].map((h) => <Th key={h}>{h}</Th>)}</tr></thead>
          <tbody>
            {SUPPORT_SESSIONS.map((s, i) => (
              <tr key={i} className="last:[&>td]:border-b-0">
                <Td className="text-[12.5px] font-semibold text-title">{s.engineer}</Td>
                <Td>{s.tenant}</Td>
                <Td className="text-[12.5px] text-body">{s.reason}</Td>
                <Td className="text-xs text-faint">{s.when}</Td>
                <Td>{s.status === "active" ? <Chip tone="blue">Active</Chip> : <Chip>Ended</Chip>}</Td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableCard>
      {start && (
        <Modal title="Start support session" onClose={() => setStart(false)}
          footer={<>
            <button onClick={() => setStart(false)} className="inline-flex h-[34px] items-center rounded-lg border border-border bg-white px-3 text-xs font-bold text-navy hover:bg-muted">Cancel</button>
            <button onClick={() => { setStart(false); toast("Support session started — access logged (prototype)", "vpn_key"); }} className="inline-flex h-[34px] items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover"><Icon name="check" size={16} />Start (logged)</button>
          </>}>
          <div className="mb-3.5"><Hint icon="gpp_maybe" tone="amber">This grants time-boxed, access-logged entry into a tenant. The tenant is notified.</Hint></div>
          <Field label="Tenant"><Select options={TENANTS.map((t) => t.name)} /></Field>
          <Field label="Reason / ticket"><TextInput placeholder="e.g. SUP-2231 · investigate scoring drift" /></Field>
        </Modal>
      )}
    </>
  );
}
