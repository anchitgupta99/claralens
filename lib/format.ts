import type {
  Actor,
  Channel,
  Grade,
  InteractionStatus,
} from "@/lib/types";

// ---------- status / badge vocab ----------
export type ChipTone =
  | "green"
  | "red"
  | "amber"
  | "blue"
  | "purple"
  | "neutral"
  | "pink";

export const STATUS_META: Record<
  InteractionStatus,
  { tone: ChipTone; icon: string; label: string }
> = {
  evaluated: { tone: "green", icon: "check_circle", label: "Evaluated" },
  "under-review": { tone: "amber", icon: "gavel", label: "Under review" },
  "not-evaluable": { tone: "neutral", icon: "block", label: "Not evaluable" },
  overridden: { tone: "purple", icon: "edit", label: "Overridden" },
  rebutted: { tone: "pink", icon: "campaign", label: "Rebutted" },
  processing: { tone: "blue", icon: "progress_activity", label: "Processing" },
  failed: { tone: "red", icon: "error", label: "Failed" },
};

export const CHANNEL_META: Record<
  Channel,
  { icon: string; cls: string; label: string }
> = {
  voice: { icon: "call", cls: "mb-voice", label: "Voice" },
  whatsapp: { icon: "chat", cls: "mb-whatsapp", label: "WhatsApp" },
  sms: { icon: "sms", cls: "mb-sms", label: "SMS" },
  email: { icon: "mail", cls: "mb-email", label: "Email" },
};

export function gradeColor(g: Grade): string {
  return g === "Excellent"
    ? "#28a745"
    : g === "Pass"
      ? "#7c6cd6"
      : g === "Fail"
        ? "#dc3545"
        : "#c7c7c7";
}

export function scoreColor(pct: number): string {
  return pct >= 0.85 ? "#28a745" : pct >= 0.6 ? "#7c6cd6" : "#dc3545";
}

export function fmtSec(s: number): string {
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
}

export function actorLabel(a: Actor): string {
  return a === "bot" ? "Bot" : "Agent";
}

// ---------- date-range filtering (relative to the newest interaction) ----------
const IX_MONTHS: Record<string, number> = {
  Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
  Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11,
};

export type DateRange =
  | "all"
  | "today"
  | "yesterday"
  | "7d"
  | "30d"
  | "month";

export function parseIxDate(str: string): Date | null {
  const m = /(\d{1,2})\s+([A-Za-z]{3})/.exec(str || "");
  if (!m) return null;
  const mon = IX_MONTHS[m[2]];
  if (mon == null) return null;
  return new Date(2026, mon, +m[1]);
}

export function inDateRange(
  dateStr: string,
  range: DateRange,
  ref: Date,
): boolean {
  const d = parseIxDate(dateStr);
  if (!d) return false;
  const day = 864e5;
  const t = d.getTime();
  const r = ref.getTime();
  if (range === "today") return t === r;
  if (range === "yesterday") return t === r - day;
  if (range === "7d") return t > r - 7 * day;
  if (range === "30d") return t > r - 30 * day;
  if (range === "month")
    return d.getMonth() === ref.getMonth() && d.getFullYear() === ref.getFullYear();
  return true;
}
