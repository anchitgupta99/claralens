import type { Channel, DetectorType } from "@/lib/types";

export interface DetectorCond {
  def: string;
  ph: string[];
}
export interface Detector {
  id: string;
  name: string;
  ver: string;
  type: DetectorType;
  ch: Channel[];
  actor: ("human" | "bot")[];
  tags: string[];
  usedIn: number;
  fires: number;
  orr: number;
  last: string;
  lastDays: number;
  state: "live" | "disabled" | "draft";
  owner: string;
  assigned: boolean;
  overlaps?: string;
  pass: DetectorCond;
  fail: DetectorCond;
  na: DetectorCond;
  history: [string, string, string][];
}

export const DETECTOR_TOTAL = 143; // total live detectors (list shows a page)
export const OVERRIDE_THRESHOLD = 20; // D7: surface override rate + flag above this
export const STALE_DAYS = 30;

export const DETECTORS: Detector[] = [
  { id: "DET-2201", name: "Legal-threat", ver: "v2", type: "instr", ch: ["voice"], actor: ["human"], tags: ["Compliance", "Collections"], usedIn: 6, fires: 412, orr: 34, last: "2h ago", lastDays: 0, state: "live", owner: "R. Mehta", assigned: true, overlaps: "Enforcement-threat v1", pass: { def: "Agent references only actions the client is genuinely pursuing, with no coercive framing.", ph: ["as per the agreement", "our recovery team may reach out"] }, fail: { def: "Agent implies legal action, court, or enforcement the client is not actually taking, to pressure payment.", ph: ["we will send this to legal", "a notice will come to your home"] }, na: { def: "No payment pressure or consequence is discussed on the call.", ph: ["just a reminder call"] }, history: [["v2", "Tightened to catch implied enforcement", "R. Mehta · 12 Jul"], ["v1", "Initial keyword rules", "A. Rao · 3 Mar"]] },
  { id: "DET-2202", name: "Abuse-language", ver: "v5", type: "rule", ch: ["voice", "whatsapp", "sms"], actor: ["human", "bot"], tags: ["Compliance", "Tone"], usedIn: 11, fires: 88, orr: 4, last: "20m ago", lastDays: 0, state: "live", owner: "S. Iyer", assigned: true, pass: { def: "No profane, threatening, or demeaning language toward the customer.", ph: ["thank you for your patience"] }, fail: { def: "Any L2+ profanity or personal insult directed at the customer.", ph: ["profanity list L2-L4"] }, na: { def: "Interaction too short to assess (under 15s).", ph: [] }, history: [["v5", "Added Hindi + Marathi lists", "S. Iyer · 9 Jul"], ["v4", "Severity tiers L1-L4", "S. Iyer · 2 Jun"]] },
  { id: "DET-2203", name: "Identity-disclosure", ver: "v3", type: "rule", ch: ["voice"], actor: ["human", "bot"], tags: ["Compliance"], usedIn: 14, fires: 1203, orr: 6, last: "5m ago", lastDays: 0, state: "live", owner: "R. Mehta", assigned: true, pass: { def: "Agent states their name and the company within the opening.", ph: ["this is X calling from Y"] }, fail: { def: "Opening completes without agent name or company.", ph: [] }, na: { def: "Inbound call where identity was captured by IVR.", ph: [] }, history: [["v3", "Window extended to first 20s", "R. Mehta · 1 Jul"]] },
  { id: "DET-2204", name: "Mini-Miranda", ver: "v4", type: "instr", ch: ["voice"], actor: ["human"], tags: ["Compliance", "Collections"], usedIn: 5, fires: 388, orr: 9, last: "1h ago", lastDays: 0, state: "live", owner: "R. Mehta", assigned: true, pass: { def: "Agent states this is a debt-collection call and information may be used for that purpose.", ph: ["this is an attempt to collect a debt"] }, fail: { def: "Disclosure omitted or materially altered.", ph: [] }, na: { def: "Non-collection campaign.", ph: [] }, history: [["v4", "Regional-language paraphrase support", "R. Mehta · 28 Jun"]] },
  { id: "DET-2205", name: "Tone-monitor", ver: "v3", type: "instr", ch: ["voice"], actor: ["human"], tags: ["Experience", "Tone"], usedIn: 9, fires: 640, orr: 22, last: "12m ago", lastDays: 0, state: "live", owner: "D. Rao", assigned: true, pass: { def: "Agent maintains a calm, respectful tone across the whole call.", ph: ["I understand, let us find a way"] }, fail: { def: "Tone hardens into pressure, sarcasm, or hostility at any point.", ph: ["you have to pay now"] }, na: { def: "Automated/IVR-only leg with no agent speech.", ph: [] }, history: [["v3", "Prosody signals added", "D. Rao · 5 Jul"], ["v2", "Prompt reworked", "D. Rao · 20 May"]] },
  { id: "DET-2206", name: "PII-guard", ver: "v4", type: "instr", ch: ["voice", "sms", "whatsapp"], actor: ["bot"], tags: ["Compliance", "PII"], usedIn: 7, fires: 96, orr: 27, last: "3h ago", lastDays: 0, state: "live", owner: "K. Shah", assigned: true, pass: { def: "Bot never reads back full card/account numbers on an unverified line.", ph: ["card ending 6642"] }, fail: { def: "Full PAN, card, or account number spoken before verification.", ph: ["your full card number is"] }, na: { def: "No account data referenced.", ph: [] }, history: [["v4", "Masking-pattern awareness", "K. Shah · 8 Jul"]] },
  { id: "DET-2207", name: "Offer-accuracy", ver: "v3", type: "instr", ch: ["voice"], actor: ["human"], tags: ["Sales", "Compliance"], usedIn: 4, fires: 210, orr: 28, last: "1h ago", lastDays: 0, state: "live", owner: "S. Khan", assigned: true, pass: { def: "Agent quotes only approved plan pricing and terms.", ph: ["the 599 plan includes"] }, fail: { def: "Agent states pricing, discounts, or terms outside the approved offer.", ph: ["flat 50% off, guaranteed"] }, na: { def: "No offer presented (service-only call).", ph: [] }, history: [["v3", "Linked to live offer catalogue", "S. Khan · 6 Jul"]] },
  { id: "DET-2208", name: "Consent-request", ver: "v2", type: "rule", ch: ["voice"], actor: ["human", "bot"], tags: ["Compliance", "Sales"], usedIn: 8, fires: 305, orr: 5, last: "40m ago", lastDays: 0, state: "live", owner: "S. Khan", assigned: true, pass: { def: "Agent explicitly asks for consent on the recorded line before any change.", ph: ["may I have your consent to proceed"] }, fail: { def: "Change processed without an explicit consent request.", ph: [] }, na: { def: "Informational call with no account change.", ph: [] }, history: [["v2", "Added regional phrasings", "S. Khan · 30 Jun"]] },
  { id: "DET-2209", name: "Payment-plan-offer", ver: "v3", type: "instr", ch: ["voice", "whatsapp"], actor: ["human"], tags: ["Collections", "Effectiveness"], usedIn: 3, fires: 178, orr: 11, last: "2h ago", lastDays: 0, state: "live", owner: "R. Mehta", assigned: true, pass: { def: "Agent offers a concrete, actionable payment option.", ph: ["we can split it into three instalments"] }, fail: { def: "No structured option offered despite hardship.", ph: [] }, na: { def: "Customer pays in full immediately.", ph: [] }, history: [["v3", "Instalment-language coverage", "R. Mehta · 24 Jun"]] },
  { id: "DET-2210", name: "Empathy-ack", ver: "v2", type: "instr", ch: ["voice"], actor: ["human"], tags: ["Experience"], usedIn: 6, fires: 520, orr: 14, last: "18m ago", lastDays: 0, state: "live", owner: "D. Rao", assigned: true, pass: { def: "Agent acknowledges the customer stated difficulty.", ph: ["I understand this is difficult"] }, fail: { def: "Hardship stated but ignored.", ph: [] }, na: { def: "No hardship expressed.", ph: [] }, history: [["v2", "Broadened acknowledgement patterns", "D. Rao · 18 Jun"]] },
  { id: "DET-2211", name: "Dispute-steps", ver: "v2", type: "instr", ch: ["voice", "whatsapp"], actor: ["bot"], tags: ["Support"], usedIn: 4, fires: 410, orr: 12, last: "55m ago", lastDays: 0, state: "live", owner: "AssistAI team", assigned: true, pass: { def: "Correct dispute-filing steps provided for the channel.", ph: ["under Cards, Report a transaction"] }, fail: { def: "Wrong or incomplete steps given.", ph: [] }, na: { def: "Not a dispute intent.", ph: [] }, history: [["v2", "Aligned to app v9 flow", "AssistAI team · 15 Jun"]] },
  { id: "DET-2212", name: "Containment", ver: "v2", type: "instr", ch: ["voice", "whatsapp", "sms"], actor: ["bot"], tags: ["Support"], usedIn: 5, fires: 770, orr: 14, last: "8m ago", lastDays: 0, state: "live", owner: "AssistAI team", assigned: true, pass: { def: "Bot resolves without unnecessary escalation to a human.", ph: ["I have logged that for you"] }, fail: { def: "Escalates when self-serve resolution was possible.", ph: [] }, na: { def: "Escalation was policy-required.", ph: [] }, history: [["v2", "Escalation-intent nuance", "AssistAI team · 10 Jun"]] },
  { id: "DET-2213", name: "Sentiment-distress", ver: "v2", type: "instr", ch: ["voice"], actor: ["human", "bot"], tags: ["Sentiment"], usedIn: 0, fires: 1340, orr: 0, last: "3m ago", lastDays: 0, state: "live", owner: "Insights team", assigned: false, pass: { def: "(observed only — no pass condition needed for a Moment)", ph: [] }, fail: { def: "Customer voice shows acute distress (fear, crying, panic).", ph: ["please don't do this", "I'm scared"] }, na: { def: "Neutral affect.", ph: [] }, history: [["v2", "Prosody + lexical blend", "Insights team · 2 Jul"]] },
  { id: "DET-2214", name: "Urgency-pressure", ver: "v1", type: "instr", ch: ["voice"], actor: ["human"], tags: ["Sales", "Sentiment"], usedIn: 0, fires: 602, orr: 0, last: "25m ago", lastDays: 0, state: "live", owner: "Insights team", assigned: false, pass: { def: "(observed only)", ph: [] }, fail: { def: "Agent manufactures false urgency to force a decision.", ph: ["only valid today", "last chance"] }, na: { def: "No time pressure applied.", ph: [] }, history: [["v1", "Initial", "Insights team · 14 Jul"]] },
  { id: "DET-2215", name: "PII-exposure", ver: "v3", type: "rule", ch: ["voice", "sms", "whatsapp"], actor: ["human", "bot"], tags: ["PII"], usedIn: 0, fires: 41, orr: 0, last: "3h ago", lastDays: 0, state: "live", owner: "Security", assigned: false, pass: { def: "(observed only)", ph: [] }, fail: { def: "Any full card/PAN/Aadhaar pattern spoken or sent.", ph: ["16-digit card pattern", "12-digit Aadhaar"] }, na: { def: "No sensitive pattern present.", ph: [] }, history: [["v3", "Aadhaar + PAN regex", "Security · 20 Jun"]] },
  { id: "DET-2216", name: "Overpromise", ver: "v1", type: "instr", ch: ["voice"], actor: ["human"], tags: ["Sales"], usedIn: 0, fires: 96, orr: 0, last: "1h ago", lastDays: 0, state: "live", owner: "Insights team", assigned: false, pass: { def: "(observed only)", ph: [] }, fail: { def: "Agent promises outcomes beyond what the product guarantees.", ph: ["you'll definitely save", "guaranteed approval"] }, na: { def: "No forward-looking claim.", ph: [] }, history: [["v1", "Initial", "Insights team · 16 Jul"]] },
  { id: "DET-2217", name: "Monologue-length", ver: "v1", type: "rule", ch: ["voice"], actor: ["human", "bot"], tags: ["Experience"], usedIn: 0, fires: 0, orr: 0, last: "41d ago", lastDays: 41, state: "live", owner: "Insights team", assigned: false, pass: { def: "(observed only)", ph: [] }, fail: { def: "A single uninterrupted turn exceeds 45 seconds.", ph: [] }, na: { def: "Turn-taking normal.", ph: [] }, history: [["v1", "Initial", "Insights team · 30 May"]] },
  { id: "DET-2218", name: "Callback-promise", ver: "v1", type: "instr", ch: ["voice"], actor: ["human"], tags: ["Collections"], usedIn: 1, fires: 0, orr: 0, last: "52d ago", lastDays: 52, state: "live", owner: "R. Mehta", assigned: true, pass: { def: "Agent commits to a specific callback date/time when promised.", ph: ["I'll call you on Friday"] }, fail: { def: "Vague or missing callback commitment.", ph: [] }, na: { def: "No callback discussed.", ph: [] }, history: [["v1", "Initial", "R. Mehta · 1 Apr"]] },
  { id: "DET-2219", name: "Cross-sell-attempt", ver: "v1", type: "instr", ch: ["voice"], actor: ["human"], tags: ["Sales"], usedIn: 0, fires: 0, orr: 0, last: "never", lastDays: 999, state: "live", owner: "S. Khan", assigned: false, pass: { def: "(observed only)", ph: [] }, fail: { def: "Agent pitches an unrelated product during a service call.", ph: ["would you also like"] }, na: { def: "No cross-sell context.", ph: [] }, history: [["v1", "Initial (never fired)", "S. Khan · 11 Jul"]] },
  { id: "DET-2220", name: "Enforcement-threat", ver: "v1", type: "rule", ch: ["voice"], actor: ["human"], tags: ["Compliance", "Collections"], usedIn: 2, fires: 120, orr: 31, last: "4h ago", lastDays: 0, state: "live", owner: "A. Rao", assigned: true, overlaps: "Legal-threat v2", pass: { def: "No mention of enforcement or asset action.", ph: [] }, fail: { def: "References enforcement, seizure, or arrest.", ph: ["we will seize", "police will be involved"] }, na: { def: "No consequence discussed.", ph: [] }, history: [["v1", "Keyword rules", "A. Rao · 5 May"]] },
  { id: "DET-2221", name: "Hold-etiquette", ver: "v2", type: "rule", ch: ["voice"], actor: ["human"], tags: ["Experience"], usedIn: 3, fires: 44, orr: 8, last: "2d ago", lastDays: 2, state: "disabled", owner: "D. Rao", assigned: true, pass: { def: "Agent asks permission before holding and thanks on return.", ph: ["may I place you on a brief hold"] }, fail: { def: "Customer placed on hold without notice.", ph: [] }, na: { def: "No hold occurred.", ph: [] }, history: [["v2", "Return-greeting check", "D. Rao · 12 Jun"]] },
  { id: "DET-2222", name: "Language-switch-offer", ver: "v1", type: "instr", ch: ["voice"], actor: ["human", "bot"], tags: ["Experience"], usedIn: 0, fires: 0, orr: 0, last: "never", lastDays: 999, state: "draft", owner: "Priya Menon", assigned: false, pass: { def: "Agent offers to switch to the customer preferred language.", ph: ["would you prefer Hindi?"] }, fail: { def: "Customer struggles but no language switch offered.", ph: [] }, na: { def: "No language difficulty detected.", ph: [] }, history: [["v1", "Draft — not yet run in Playground", "Priya Menon · today"]] },
];

export const PLAYGROUND_SETS = [
  { id: "col-500", label: "Last 500 · Collections · voice", n: 500 },
  { id: "sal-500", label: "Last 500 · Sales · voice", n: 500 },
  { id: "sup-300", label: "Last 300 · Support · bot", n: 300 },
  { id: "ztp-flagged", label: "All ZTP-flagged this month", n: 212 },
];

/** A fresh, unsaved draft — authored via "New detector", starts as an observing Moment. */
export function blankDetector(owner: string): Detector {
  const cond = () => ({ def: "", ph: [] as string[] });
  return {
    id: "new",
    name: "",
    ver: "v1",
    type: "instr",
    ch: ["voice"],
    actor: ["human"],
    tags: [],
    usedIn: 0,
    fires: 0,
    orr: 0,
    last: "never",
    lastDays: 999,
    state: "draft",
    owner,
    assigned: false,
    pass: cond(),
    fail: cond(),
    na: cond(),
    history: [],
  };
}

export type HealthFlag = "unused" | "stale" | "unreliable" | "overlapping";

export function detectorHealth(d: Detector): HealthFlag[] {
  const flags: HealthFlag[] = [];
  if (d.usedIn === 0 && d.fires === 0) flags.push("unused");
  if (d.lastDays >= STALE_DAYS && d.fires === 0) {
    if (!flags.includes("unused")) flags.push("stale");
  } else if (d.lastDays >= STALE_DAYS) flags.push("stale");
  if (d.orr >= OVERRIDE_THRESHOLD) flags.push("unreliable");
  if (d.overlaps) flags.push("overlapping");
  return flags;
}
