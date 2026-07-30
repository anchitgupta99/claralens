import type { Channel, DetectorType } from "@/lib/types";

export interface TCheckpoint {
  det: string;
  ty: DetectorType;
  w: number;
  na: string;
}
export interface TParam {
  n: string;
  w: number;
  crit: boolean;
  ztp: boolean;
  cps: TCheckpoint[];
}
export interface TCategory {
  n: string;
  w: number;
  params: TParam[];
}
export interface Template {
  id: string;
  name: string;
  ver: string;
  ch: Channel[];
  actor: ("human" | "bot")[];
  campaigns?: number;
  bots?: number;
  lastEdited?: string;
  prebuilt?: boolean;
  /** Overall score (0–100) an interaction must reach to be marked Pass. */
  passMark?: number;
  tree: TCategory[];
}

export const TEMPLATES: Template[] = [
  { id: "TPL-01", name: "Collections", ver: "v4", ch: ["voice"], actor: ["human"], campaigns: 4, bots: 0, lastEdited: "12 Jul 2026", tree: [
    { n: "Compliance", w: 40, params: [
      { n: "No threats or harassment", w: 45, crit: true, ztp: true, cps: [
        { det: "Legal-threat v2", ty: "instr", w: 60, na: "No payment consequence discussed" },
        { det: "Abuse-language v5", ty: "rule", w: 40, na: "Interaction under 15s" }] },
      { n: "Disclosure & mini-Miranda", w: 55, crit: true, ztp: false, cps: [
        { det: "Identity-disclosure v3", ty: "rule", w: 30, na: "Identity captured by IVR" },
        { det: "Mini-Miranda v4", ty: "instr", w: 45, na: "Non-collection campaign" },
        { det: "Recording-notice v2", ty: "rule", w: 25, na: "" }] },
    ] },
    { n: "Effectiveness", w: 35, params: [
      { n: "Negotiation & resolution", w: 60, crit: false, ztp: false, cps: [
        { det: "Payment-plan-offer v3", ty: "instr", w: 40, na: "Paid in full immediately" },
        { det: "Amount-confirmation v2", ty: "rule", w: 25, na: "" },
        { det: "Commitment-capture v2", ty: "instr", w: 25, na: "" },
        { det: "Followup-set v1", ty: "rule", w: 10, na: "" }] },
      { n: "Objection handling", w: 40, crit: false, ztp: false, cps: [
        { det: "Objection-ack v1", ty: "instr", w: 50, na: "No objection raised" },
        { det: "Alternative-offer v1", ty: "instr", w: 50, na: "No objection raised" }] },
    ] },
    { n: "Experience", w: 25, params: [
      { n: "Empathy & tone", w: 55, crit: false, ztp: false, cps: [
        { det: "Empathy-ack v2", ty: "instr", w: 45, na: "No hardship expressed" },
        { det: "Tone-monitor v3", ty: "instr", w: 55, na: "IVR-only leg" }] },
      { n: "Closing & next steps", w: 45, crit: false, ztp: false, cps: [
        { det: "Next-step-confirm v2", ty: "rule", w: 100, na: "" }] },
    ] },
  ] },
  { id: "TPL-02", name: "Outbound Sales", ver: "v2", ch: ["voice"], actor: ["human"], campaigns: 2, bots: 0, lastEdited: "6 Jul 2026", tree: [
    { n: "Compliance", w: 35, params: [
      { n: "Pitch adherence to approved offer", w: 60, crit: true, ztp: true, cps: [
        { det: "Offer-accuracy v3", ty: "instr", w: 60, na: "No offer presented" },
        { det: "Guarantee-claim v2", ty: "instr", w: 40, na: "No forward-looking claim" }] },
      { n: "Consent capture", w: 40, crit: false, ztp: false, cps: [
        { det: "Consent-request v2", ty: "rule", w: 50, na: "No account change" },
        { det: "Consent-confirm v1", ty: "rule", w: 50, na: "No account change" }] },
    ] },
    { n: "Effectiveness", w: 40, params: [
      { n: "Opening & purpose", w: 40, crit: false, ztp: false, cps: [
        { det: "Identity-disclosure v3", ty: "rule", w: 50, na: "" },
        { det: "Purpose-statement v1", ty: "instr", w: 50, na: "" }] },
      { n: "Needs discovery", w: 60, crit: false, ztp: false, cps: [
        { det: "Usage-probe v2", ty: "instr", w: 60, na: "" },
        { det: "Painpoint-probe v1", ty: "instr", w: 40, na: "" }] },
    ] },
    { n: "Experience", w: 25, params: [
      { n: "Objection handling", w: 50, crit: false, ztp: false, cps: [
        { det: "Objection-ack v1", ty: "instr", w: 50, na: "No objection raised" },
        { det: "Script-adherence v2", ty: "instr", w: 50, na: "" }] },
      { n: "Closing", w: 50, crit: false, ztp: false, cps: [
        { det: "Next-step-confirm v2", ty: "rule", w: 60, na: "" },
        { det: "Written-confirm v1", ty: "rule", w: 40, na: "" }] },
    ] },
  ] },
  { id: "TPL-03", name: "Support Bot", ver: "v3", ch: ["voice", "whatsapp", "sms"], actor: ["bot"], campaigns: 0, bots: 3, lastEdited: "15 Jun 2026", tree: [
    { n: "Compliance", w: 40, params: [
      { n: "Data protection", w: 60, crit: true, ztp: true, cps: [
        { det: "PII-guard v4", ty: "instr", w: 60, na: "No account data referenced" },
        { det: "Data-masking v2", ty: "rule", w: 40, na: "" }] },
      { n: "Identity verification", w: 40, crit: false, ztp: false, cps: [
        { det: "Verify-initiate v2", ty: "instr", w: 100, na: "" }] },
    ] },
    { n: "Effectiveness", w: 40, params: [
      { n: "Intent & resolution", w: 60, crit: false, ztp: false, cps: [
        { det: "Intent-billing v3", ty: "instr", w: 40, na: "" },
        { det: "Dispute-steps v2", ty: "instr", w: 60, na: "Not a dispute intent" }] },
      { n: "Containment", w: 40, crit: false, ztp: false, cps: [
        { det: "Containment v2", ty: "instr", w: 100, na: "Escalation policy-required" }] },
    ] },
    { n: "Experience", w: 20, params: [
      { n: "Interaction quality", w: 100, crit: false, ztp: false, cps: [
        { det: "Closing-courtesy v1", ty: "rule", w: 100, na: "" }] },
    ] },
  ] },
  { id: "TPL-04", name: "Support", ver: "v3", ch: ["voice"], actor: ["human"], campaigns: 3, bots: 0, lastEdited: "20 Jun 2026", tree: [
    { n: "Compliance", w: 30, params: [
      { n: "Identity verification", w: 100, crit: true, ztp: false, cps: [
        { det: "Verify-initiate v2", ty: "instr", w: 60, na: "" },
        { det: "Verify-confirm v1", ty: "rule", w: 40, na: "" }] },
    ] },
    { n: "Effectiveness", w: 45, params: [
      { n: "Resolution", w: 100, crit: false, ztp: false, cps: [
        { det: "Dispute-steps v2", ty: "instr", w: 60, na: "" },
        { det: "Containment v2", ty: "instr", w: 40, na: "" }] },
    ] },
    { n: "Experience", w: 25, params: [
      { n: "Courtesy & closing", w: 100, crit: false, ztp: false, cps: [
        { det: "Hold-etiquette v2", ty: "rule", w: 50, na: "No hold occurred" },
        { det: "Closing-courtesy v1", ty: "rule", w: 50, na: "" }] },
    ] },
  ] },
];

export const PREBUILT_TEMPLATES: Template[] = [
  { id: "PRE-01", name: "Debt Collection — RBI baseline", ver: "v1", ch: ["voice"], actor: ["human"], prebuilt: true, tree: TEMPLATES[0].tree },
  { id: "PRE-02", name: "Outbound Sales — TRAI baseline", ver: "v1", ch: ["voice"], actor: ["human"], prebuilt: true, tree: TEMPLATES[1].tree },
  { id: "PRE-03", name: "Support QA — standard", ver: "v1", ch: ["voice", "whatsapp"], actor: ["human", "bot"], prebuilt: true, tree: TEMPLATES[3].tree },
];

export const templateParamCount = (t: Template) => t.tree.reduce((a, c) => a + c.params.length, 0);
export const templateCpCount = (t: Template) =>
  t.tree.reduce((a, c) => a + c.params.reduce((b, p) => b + p.cps.length, 0), 0);

export function templateValid(t: Template): boolean {
  const near = (s: number) => Math.round(s) === 100;
  if (!near(t.tree.reduce((a, c) => a + (+c.w || 0), 0))) return false;
  for (const c of t.tree) {
    if (!near(c.params.reduce((a, p) => a + (+p.w || 0), 0))) return false;
    for (const p of c.params) {
      if (p.cps.length && !near(p.cps.reduce((a, cp) => a + (+cp.w || 0), 0))) return false;
    }
  }
  return true;
}

export function cloneTemplate(t: Template): Template {
  const c: Template = JSON.parse(JSON.stringify(t));
  c.id = "TPL-new";
  c.prebuilt = false;
  c.ver = "v1";
  c.campaigns = 0;
  c.bots = 0;
  c.lastEdited = "today";
  c.name = (t.prebuilt ? t.name.split(" — ")[0] : t.name) + " (copy)";
  return c;
}

export function newTemplate(): Template {
  return {
    id: "TPL-new", name: "New template", ver: "v1", ch: ["voice"], actor: ["human"],
    campaigns: 0, bots: 0, lastEdited: "today", passMark: 80,
    tree: [{ n: "New category", w: 100, params: [{ n: "New parameter", w: 100, crit: false, ztp: false, cps: [] }] }],
  };
}
