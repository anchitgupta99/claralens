import type { ChipTone } from "@/lib/format";

export interface Tenant {
  id?: string;
  name: string;
  plan: "Enterprise" | "Growth" | "Trial";
  vol: string;
  users: number;
  status: "active" | "trial" | "provisioning" | "suspended" | "pending";
  since: string;
  usage: number;
}

export const TENANTS: Tenant[] = [
  { name: "HDFC Bank", plan: "Enterprise", vol: "1.2M / mo", users: 48, status: "active", since: "Jan 2025", usage: 78 },
  { name: "ICICI Bank", plan: "Enterprise", vol: "940K / mo", users: 36, status: "active", since: "Mar 2025", usage: 64 },
  { name: "Airtel", plan: "Growth", vol: "520K / mo", users: 22, status: "active", since: "Jun 2025", usage: 91 },
  { name: "Vodafone Idea", plan: "Enterprise", vol: "680K / mo", users: 29, status: "active", since: "Feb 2025", usage: 55 },
  { name: "Bajaj Finserv", plan: "Growth", vol: "310K / mo", users: 14, status: "trial", since: "Jul 2026", usage: 40 },
  { name: "Kotak Mahindra", plan: "Enterprise", vol: "—", users: 3, status: "provisioning", since: "Jul 2026", usage: 0 },
];

export const TENANT_STATUS: Record<Tenant["status"], [ChipTone, string]> = {
  active: ["green", "Active"],
  trial: ["amber", "Trial"],
  provisioning: ["blue", "Provisioning"],
  suspended: ["red", "Suspended"],
  pending: ["amber", "Pending setup"],
};

export const PLATFORM_HEALTH = {
  services: [
    { name: "Ingestion API", status: "operational", uptime: "99.98%", note: "" },
    { name: "Transcription", status: "degraded", uptime: "99.20%", note: "Elevated latency in ap-south-1" },
    { name: "Scoring engine", status: "operational", uptime: "99.99%", note: "" },
    { name: "Public API", status: "operational", uptime: "100.0%", note: "" },
    { name: "Webhooks", status: "operational", uptime: "99.95%", note: "" },
  ],
  throughput: [42, 44, 41, 46, 52, 58, 61, 55, 49, 57, 60, 59],
  incidents: [
    { sev: "minor", title: "Transcription latency — ap-south-1", when: "ongoing · 22m", status: "investigating" },
    { sev: "resolved", title: "Webhook retries backlog", when: "resolved · 3h ago", status: "resolved" },
  ],
};

export const GLOBAL_LIBRARY = {
  templates: 42,
  detectors: 310,
  dictionaries: 18,
  languages: "18 languages · L1–L4 severity",
};

export const SUPPORT_SESSIONS = [
  { engineer: "platform-eng · N. Rao", tenant: "Airtel", reason: "Debug ingestion lag (ticket SUP-2214)", when: "active · 8m", status: "active" },
  { engineer: "platform-eng · L. Fernandes", tenant: "HDFC Bank", reason: "Template migration assist", when: "ended · 2h ago", status: "ended" },
  { engineer: "platform-eng · N. Rao", tenant: "ICICI Bank", reason: "Webhook config review", when: "ended · 1d ago", status: "ended" },
];
