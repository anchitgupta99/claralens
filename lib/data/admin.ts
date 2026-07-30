import type { ChipTone } from "@/lib/format";

export interface User {
  name: string;
  email: string;
  role: string;
  status: "active" | "invited" | "suspended";
  last: string;
  teams: string;
}
export interface Integration {
  name: string;
  icon: string;
  desc: string;
  status: "connected" | "not-connected";
  on: boolean;
}
export interface AlertRule {
  event: string;
  channel: string[];
  to: string;
  on: boolean;
}
export interface AuditEntry {
  actor: string;
  action: string;
  target: string;
  when: string;
  ip: string;
}

/** A single governed capability a role can be granted. */
export interface AccessCap {
  id: string;
  label: string;
  icon: string;
  /** Flagged as data-governance sensitive (touches PII / recordings / export / deletion). */
  gov?: boolean;
}
/** Role-based access policy row. `pii` sets identifier visibility; `caps` are the granted governed actions. */
export interface AccessRole {
  role: string;
  pii: "Full" | "Masked" | "Redacted";
  caps: string[];
}

export const USERS: User[] = [
  { name: "Priya Menon", email: "priya.menon@claritel.ai", role: "QA Manager", status: "active", last: "now", teams: "All teams" },
  { name: "Karan Shah", email: "karan.shah@claritel.ai", role: "Senior Auditor", status: "active", last: "12m ago", teams: "Collections, Support" },
  { name: "Aarav Nair", email: "aarav.nair@claritel.ai", role: "Auditor", status: "active", last: "1h ago", teams: "Collections" },
  { name: "Meera Iyer", email: "meera.iyer@claritel.ai", role: "Auditor", status: "active", last: "3h ago", teams: "Sales" },
  { name: "Sana Roy", email: "sana.roy@claritel.ai", role: "Auditor", status: "suspended", last: "6d ago", teams: "Support" },
  { name: "Rajesh Pillai", email: "rajesh.p@hdfc.example", role: "Exec", status: "active", last: "1d ago", teams: "— (read-only)" },
  { name: "Dev Patel", email: "dev.patel@claritel.ai", role: "Auditor", status: "active", last: "5h ago", teams: "Support" },
  { name: "Anita Desai", email: "anita.desai@claritel.ai", role: "Tenant Admin", status: "invited", last: "never", teams: "All teams" },
];

export const ROLE_TONE: Record<string, ChipTone> = {
  "Tenant Admin": "neutral",
  "QA Manager": "purple",
  "Senior Auditor": "blue",
  Auditor: "blue",
  Exec: "green",
};

export const PII_LEVELS: AccessRole["pii"][] = ["Full", "Masked", "Redacted"];
export const PII_TONE: Record<AccessRole["pii"], ChipTone> = {
  Full: "red", Masked: "amber", Redacted: "green",
};

export const ACCESS_CAPS: AccessCap[] = [
  { id: "playback", label: "Play recordings", icon: "graphic_eq", gov: true },
  { id: "transcripts", label: "View transcripts", icon: "description" },
  { id: "export", label: "Export data", icon: "download", gov: true },
  { id: "override", label: "Override scores", icon: "edit_note" },
  { id: "config", label: "Edit templates & detectors", icon: "tune" },
  { id: "manageUsers", label: "Manage users & access", icon: "manage_accounts" },
  { id: "retention", label: "Manage retention & deletion", icon: "auto_delete", gov: true },
];

export const ACCESS_ROLES: AccessRole[] = [
  { role: "Tenant Admin", pii: "Full", caps: ["playback", "transcripts", "export", "override", "config", "manageUsers", "retention"] },
  { role: "QA Manager", pii: "Full", caps: ["playback", "transcripts", "export", "override", "config"] },
  { role: "Senior Auditor", pii: "Masked", caps: ["playback", "transcripts", "override"] },
  { role: "Auditor", pii: "Masked", caps: ["playback", "transcripts", "override"] },
  { role: "Exec", pii: "Redacted", caps: ["export"] },
];

export const INTEGRATIONS: Integration[] = [
  { name: "Slack", icon: "forum", desc: "Route ZTP flags and queue alerts to channels", status: "connected", on: true },
  { name: "Webhooks", icon: "webhook", desc: "POST evaluation + ZTP events to your endpoint", status: "connected", on: true },
  { name: "SSO / SAML", icon: "vpn_key", desc: "Okta — enforced for all users", status: "connected", on: true },
  { name: "Agent portal API", icon: "campaign", desc: "Inbound rebuttals from the agent portal (D2)", status: "connected", on: true },
  { name: "S3 export", icon: "cloud_upload", desc: "Nightly export of scored interactions", status: "connected", on: false },
  { name: "Zendesk", icon: "support_agent", desc: "Sync tickets as interactions", status: "not-connected", on: false },
];

export const ALERT_RULES: AlertRule[] = [
  { event: "ZTP flag raised", channel: ["Slack", "Email"], to: "#qa-alerts · QA Managers", on: true },
  { event: "Queue assignment", channel: ["Email"], to: "Assigned auditor", on: true },
  { event: "Rebuttal submitted", channel: ["Slack"], to: "#calibration", on: true },
  { event: "Evaluation run completed", channel: ["Email"], to: "Run owner", on: false },
  { event: "SLA breach (audit)", channel: ["Slack", "Email"], to: "#qa-alerts · QA Managers", on: true },
  { event: "Not-evaluable rate > 10%", channel: ["Email"], to: "QA Managers, Admin", on: true },
];

export const AUDIT_LOG: AuditEntry[] = [
  { actor: "Priya Menon", action: "Edited template", target: "Collections v4 → v5", when: "23 Jul 10:04", ip: "10.2.14.7" },
  { actor: "System", action: "Auto-fail (ZTP)", target: "IX-90412", when: "23 Jul 10:49", ip: "—" },
  { actor: "Anita Desai", action: "Invited user", target: "anita.desai@claritel.ai", when: "23 Jul 09:30", ip: "10.2.14.9" },
  { actor: "Karan Shah", action: "Overrode checkpoint", target: "IX-90388 · Pitch adherence", when: "23 Jul 09:12", ip: "10.2.15.3" },
  { actor: "Priya Menon", action: "Disabled detector", target: "Hold-etiquette v2", when: "22 Jul 18:40", ip: "10.2.14.7" },
  { actor: "System", action: "Retention purge", target: "1,204 recordings > 180d", when: "22 Jul 02:00", ip: "—" },
  { actor: "Rajesh Pillai", action: "Exported report", target: "Exec summary · July", when: "21 Jul 16:22", ip: "49.36.x.x" },
  { actor: "Priya Menon", action: "Suspended user", target: "sana.roy@claritel.ai", when: "21 Jul 11:05", ip: "10.2.14.7" },
];
