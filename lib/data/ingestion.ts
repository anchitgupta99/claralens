import type { Actor, Channel } from "@/lib/types";

export interface Source {
  name: string;
  type: string;
  status: "connected" | "degraded" | "error";
  lastSync: string;
  volume: string;
  detail: string;
}
export interface UploadPreviewRow {
  file: string;
  client: string;
  campaign: string;
  agent: string;
  channel: Channel | "—";
  actor: Actor | "—";
  status: "valid" | "warn" | "error";
}

export const SOURCES: Source[] = [
  { name: "Genesys Cloud · Voice", type: "API connector", status: "connected", lastSync: "2m ago", volume: "8,420 / day", detail: "" },
  { name: "Twilio · SMS + WhatsApp", type: "API connector", status: "connected", lastSync: "1m ago", volume: "3,100 / day", detail: "" },
  { name: "Exotel · Voice", type: "API connector", status: "degraded", lastSync: "18m ago", volume: "2,050 / day", detail: "Elevated ingest latency" },
  { name: "S3 · call-recordings", type: "Storage bucket", status: "connected", lastSync: "5m ago", volume: "1.2 TB", detail: "" },
  { name: "Zoho Desk · Email", type: "API connector", status: "error", lastSync: "3h ago", volume: "—", detail: "Auth token expired — reconnect" },
  { name: "Manual uploads", type: "Upload", status: "connected", lastSync: "today", volume: "420 this week", detail: "" },
];

export const UPLOAD_PREVIEW: UploadPreviewRow[] = [
  { file: "call_88421.wav", client: "HDFC Bank", campaign: "Collections · HDFC", agent: "Rahul Verma", channel: "voice", actor: "human", status: "valid" },
  { file: "call_88422.wav", client: "HDFC Bank", campaign: "Collections · HDFC", agent: "Neha Joshi", channel: "voice", actor: "human", status: "valid" },
  { file: "chat_10233.json", client: "ICICI Bank", campaign: "Support · ICICI", agent: "AssistAI", channel: "whatsapp", actor: "bot", status: "valid" },
  { file: "call_88425.wav", client: "—", campaign: "—", agent: "Imran Sheikh", channel: "voice", actor: "human", status: "warn" },
  { file: "recording.txt", client: "—", campaign: "—", agent: "—", channel: "—", actor: "—", status: "error" },
];
