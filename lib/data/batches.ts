import type { Actor, Channel } from "@/lib/types";

export type BatchOrigin = "fetch" | "upload";
export type BatchStatus = "ready" | "populating" | "empty";

export interface FetchCriteria {
  connection: string; // e.g. "Genesys Cloud · Voice"
  dateFrom: string; // "1 Jul 2026"
  dateTo: string; // "23 Jul 2026"
  frequency: string; // one of FREQUENCY_OPTIONS
  campaigns: string[]; // empty = all campaigns
  agents: string[]; // empty = all agents
  dispositions: string[]; // empty = all dispositions
  durationOp: "Any" | "Greater than" | "Less than"; // duration comparison
  durationSec: number; // threshold in seconds (ignored when durationOp === "Any")
}

export interface Batch {
  id: string;
  name: string;
  origin: BatchOrigin;
  status: BatchStatus;
  count: number;
  campaigns: string[];
  channels: Channel[];
  actors: Actor[];
  dateRange: string;
  created: string;
  createdBy: string;
  assignedTo: string | null; // assignment name, or null if not yet assigned
  criteria?: FetchCriteria; // present when origin === "fetch"
  archived?: boolean;
}

// Connections available to fetch from (mirrors the connected SOURCES in ingestion.ts)
export const FETCH_CONNECTIONS = [
  "Genesys Cloud · Voice",
  "Twilio · SMS + WhatsApp",
  "Exotel · Voice",
  "S3 · call-recordings",
];
export const FREQUENCY_OPTIONS = ["All time", "Weekdays", "Weekends", "Weekly", "Monthly"];
export const DURATION_OPERATORS = ["Any", "Greater than", "Less than"];
export const CAMPAIGN_OPTIONS = ["All campaigns", "Collections · HDFC", "Sales · Airtel Postpaid", "Support · ICICI"];
export const AGENT_OPTIONS = ["All agents", "Rahul Verma", "Neha Joshi", "Deepa Rao", "Imran Sheikh"];
export const DISPOSITION_OPTIONS = ["All dispositions", "Promise to pay", "Callback", "Not interested", "Resolved", "No answer"];

export const BATCHES: Batch[] = [
  {
    id: "BATCH-1042",
    name: "HDFC Collections · Jul voice",
    origin: "fetch",
    status: "ready",
    count: 8420,
    campaigns: ["Collections · HDFC"],
    channels: ["voice"],
    actors: ["human"],
    dateRange: "1–23 Jul 2026",
    created: "23 Jul",
    createdBy: "Priya Menon",
    assignedTo: "Collections Q3 audit",
    criteria: { connection: "Genesys Cloud · Voice", dateFrom: "1 Jul 2026", dateTo: "23 Jul 2026", frequency: "All time", campaigns: ["Collections · HDFC"], agents: [], dispositions: [], durationOp: "Greater than", durationSec: 30 },
  },
  {
    id: "BATCH-1041",
    name: "Airtel Sales · Jul voice",
    origin: "fetch",
    status: "ready",
    count: 2600,
    campaigns: ["Sales · Airtel Postpaid"],
    channels: ["voice"],
    actors: ["human"],
    dateRange: "1–23 Jul 2026",
    created: "23 Jul",
    createdBy: "Priya Menon",
    assignedTo: "Sales calibration",
    criteria: { connection: "Genesys Cloud · Voice", dateFrom: "1 Jul 2026", dateTo: "23 Jul 2026", frequency: "Weekdays", campaigns: ["Sales · Airtel Postpaid"], agents: [], dispositions: [], durationOp: "Any", durationSec: 0 },
  },
  {
    id: "BATCH-1039",
    name: "ICICI Support · WhatsApp export",
    origin: "upload",
    status: "ready",
    count: 920,
    campaigns: ["Support · ICICI"],
    channels: ["whatsapp"],
    actors: ["human", "bot"],
    dateRange: "10–22 Jul 2026",
    created: "22 Jul",
    createdBy: "Arjun Nair",
    assignedTo: null,
  },
  {
    id: "BATCH-1036",
    name: "Bot QA sample · mixed",
    origin: "fetch",
    status: "populating",
    count: 5200,
    campaigns: ["Support · ICICI"],
    channels: ["voice", "whatsapp", "sms"],
    actors: ["bot"],
    dateRange: "1–20 Jul 2026",
    created: "20 Jul",
    createdBy: "Priya Menon",
    assignedTo: null,
    criteria: { connection: "Twilio · SMS + WhatsApp", dateFrom: "1 Jul 2026", dateTo: "20 Jul 2026", frequency: "All time", campaigns: ["Support · ICICI"], agents: [], dispositions: [], durationOp: "Any", durationSec: 0 },
  },
  {
    id: "BATCH-1030",
    name: "Manual escalations upload",
    origin: "upload",
    status: "empty",
    count: 0,
    campaigns: [],
    channels: [],
    actors: [],
    dateRange: "—",
    created: "19 Jul",
    createdBy: "Arjun Nair",
    assignedTo: null,
  },
];
