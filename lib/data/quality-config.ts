import type { Actor, Channel } from "@/lib/types";
import type { ChipTone } from "@/lib/format";

export const ALL_TEMPLATE_NAMES = [
  "Collections v4", "Outbound Sales v2", "Support v3", "Support Bot v3",
  "Collections Text v1", "Support Email v1", "Support Bot Text v1",
];

export interface AssignmentDefault {
  channel: Channel;
  actor: Actor;
  template: string;
}
export interface AssignmentRow {
  unit: string;
  type: "Campaign" | "Bot";
  channel: Channel;
  actor: Actor;
  template: string;
}

export const ASSIGNMENTS: {
  defaults: AssignmentDefault[];
  rows: AssignmentRow[];
} = {
  defaults: [
    { channel: "voice", actor: "human", template: "Support v3" },
    { channel: "voice", actor: "bot", template: "Support Bot v3" },
    { channel: "whatsapp", actor: "human", template: "Collections Text v1" },
    { channel: "whatsapp", actor: "bot", template: "Support Bot Text v1" },
    { channel: "sms", actor: "bot", template: "Support Bot Text v1" },
    { channel: "email", actor: "human", template: "Support Email v1" },
  ],
  rows: [
    { unit: "Collections · HDFC", type: "Campaign", channel: "voice", actor: "human", template: "Collections v4" },
    { unit: "Collections · HDFC", type: "Campaign", channel: "whatsapp", actor: "human", template: "Collections Text v1" },
    { unit: "Sales · Airtel Postpaid", type: "Campaign", channel: "voice", actor: "human", template: "Outbound Sales v2" },
    { unit: "Support · ICICI", type: "Campaign", channel: "voice", actor: "human", template: "Support v3" },
    { unit: "Support · ICICI", type: "Campaign", channel: "email", actor: "human", template: "Support Email v1" },
    { unit: "AssistAI", type: "Bot", channel: "voice", actor: "bot", template: "Support Bot v3" },
    { unit: "AssistAI", type: "Bot", channel: "whatsapp", actor: "bot", template: "Support Bot Text v1" },
    { unit: "AssistAI", type: "Bot", channel: "sms", actor: "bot", template: "" },
  ],
};

export interface SamplingRule {
  scope: string;
  passPct: number;
  failPct: number;
  ztpPct: number;
  pool: string;
  base: { pass: number; fail: number; ztp: number };
}

export const SAMPLING_RULES: SamplingRule[] = [
  { scope: "Collections · HDFC · voice", passPct: 5, failPct: 25, ztpPct: 100, pool: "Collections pool (4)", base: { pass: 3200, fail: 640, ztp: 44 } },
  { scope: "Sales · Airtel · voice", passPct: 5, failPct: 20, ztpPct: 100, pool: "Sales pool (3)", base: { pass: 2600, fail: 520, ztp: 31 } },
  { scope: "Support · ICICI · all", passPct: 3, failPct: 15, ztpPct: 100, pool: "Support pool (5)", base: { pass: 4100, fail: 410, ztp: 12 } },
  { scope: "All bots · all channels", passPct: 2, failPct: 10, ztpPct: 100, pool: "Bot QA pool (2)", base: { pass: 5200, fail: 680, ztp: 18 } },
];
export const sampleVolume = (r: SamplingRule) =>
  Math.round((r.base.pass * r.passPct) / 100 + (r.base.fail * r.failPct) / 100 + (r.base.ztp * r.ztpPct) / 100);

export type TermSource = "global" | "override" | "custom";
export interface Term {
  t: string;
  src: TermSource;
}
export const DICTIONARIES: {
  languages: string[];
  data: Record<string, Record<string, Term[]>>;
} = {
  languages: ["English", "Hindi", "Marathi", "Tamil"],
  data: {
    English: {
      L1: [{ t: "damn", src: "global" }, { t: "hell", src: "global" }, { t: "crap", src: "global" }],
      L2: [{ t: "bloody", src: "global" }, { t: "pissed off", src: "override" }, { t: "scam artist", src: "custom" }],
      L3: [{ t: "b******d", src: "global" }, { t: "a**hole", src: "global" }],
      L4: [{ t: "[severe slur]", src: "global" }, { t: "[hate term]", src: "global" }],
    },
    Hindi: {
      L1: [{ t: "bakwaas", src: "global" }, { t: "bewakoof", src: "global" }],
      L2: [{ t: "ghatiya", src: "global" }, { t: "chor", src: "custom" }],
      L3: [{ t: "[masked L3]", src: "global" }],
      L4: [{ t: "[masked L4]", src: "global" }],
    },
    Marathi: {
      L1: [{ t: "vedgal", src: "global" }],
      L2: [{ t: "[masked L2]", src: "global" }],
      L3: [{ t: "[masked L3]", src: "global" }],
      L4: [{ t: "[masked L4]", src: "global" }],
    },
    Tamil: {
      L1: [{ t: "muttal", src: "global" }],
      L2: [{ t: "[masked L2]", src: "global" }],
      L3: [{ t: "[masked L3]", src: "global" }],
      L4: [{ t: "[masked L4]", src: "global" }],
    },
  },
};

export const SEVERITY: [string, string, ChipTone][] = [
  ["L1", "Mild", "neutral"],
  ["L2", "Moderate", "amber"],
  ["L3", "Strong", "pink"],
  ["L4", "Severe", "red"],
];
