import type { Actor, Channel } from "@/lib/types";

export interface Source {
  name: string;
  type: string;
  status: "connected" | "degraded" | "error";
  lastSync: string;
  volume: string;
  detail: string;
}
export interface Run {
  id: string;
  template: string;
  scope: string;
  created: string;
  mode: "Auto" | "Manual";
  status: "completed" | "running" | "queued" | "failed";
  total: number;
  evaluated: number;
  notEval: number;
  failed: number;
  progress: number;
  error?: string;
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

export const RUNS: Run[] = [
  { id: "RUN-4471", template: "Collections v4", scope: "Collections · HDFC · voice", created: "23 Jul 10:10", mode: "Auto", status: "completed", total: 8420, evaluated: 8180, notEval: 210, failed: 30, progress: 100 },
  { id: "RUN-4470", template: "Support Bot v3", scope: "Support · ICICI · bot", created: "23 Jul 10:02", mode: "Auto", status: "running", total: 5200, evaluated: 3320, notEval: 80, failed: 12, progress: 64 },
  { id: "RUN-4468", template: "Outbound Sales v2", scope: "Sales · Airtel · voice", created: "23 Jul 09:40", mode: "Auto", status: "completed", total: 2600, evaluated: 2510, notEval: 70, failed: 20, progress: 100 },
  { id: "RUN-4465", template: "Support v3", scope: "Support · ICICI · voice", created: "23 Jul 08:15", mode: "Manual", status: "failed", total: 1800, evaluated: 640, notEval: 20, failed: 1140, progress: 37, error: "Template scope mismatch — 1,140 email interactions in a voice run" },
  { id: "RUN-4461", template: "Collections Text v1", scope: "Collections · HDFC · whatsapp", created: "23 Jul 07:50", mode: "Auto", status: "completed", total: 920, evaluated: 900, notEval: 18, failed: 2, progress: 100 },
  { id: "RUN-4459", template: "Support Email v1", scope: "Support · ICICI · email", created: "23 Jul 07:20", mode: "Manual", status: "queued", total: 340, evaluated: 0, notEval: 0, failed: 0, progress: 0 },
];

export const PROCESSING = {
  queueDepth: 1240,
  p50: "4.2s",
  p95: "11.8s",
  failRate: "0.7%",
  throughput: [820, 910, 880, 1020, 1180, 1240, 1090, 960, 1130, 1210, 1280, 1220],
  failures: [
    { id: "IX-90225", stage: "Ingestion", error: "Audio file failed checksum", when: "14m ago", retryable: true },
    { id: "IX-90512", stage: "Transcription", error: "Diarization timeout", when: "22m ago", retryable: true },
    { id: "IX-90498", stage: "Evaluation", error: "Template version not found", when: "38m ago", retryable: false },
    { id: "IX-90477", stage: "Ingestion", error: "Unsupported codec (AMR-WB)", when: "51m ago", retryable: true },
    { id: "IX-90455", stage: "Transcription", error: "Language not detected", when: "1h ago", retryable: false },
  ],
};

export const UPLOAD_PREVIEW: UploadPreviewRow[] = [
  { file: "call_88421.wav", client: "HDFC Bank", campaign: "Collections · HDFC", agent: "Rahul Verma", channel: "voice", actor: "human", status: "valid" },
  { file: "call_88422.wav", client: "HDFC Bank", campaign: "Collections · HDFC", agent: "Neha Joshi", channel: "voice", actor: "human", status: "valid" },
  { file: "chat_10233.json", client: "ICICI Bank", campaign: "Support · ICICI", agent: "AssistAI", channel: "whatsapp", actor: "bot", status: "valid" },
  { file: "call_88425.wav", client: "—", campaign: "—", agent: "Imran Sheikh", channel: "voice", actor: "human", status: "warn" },
  { file: "recording.txt", client: "—", campaign: "—", agent: "—", channel: "—", actor: "—", status: "error" },
];
