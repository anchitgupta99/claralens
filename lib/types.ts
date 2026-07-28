// ============================================================
// Claralens — shared domain types (v0.2 scoring model)
// ============================================================

export type Channel = "voice" | "whatsapp" | "sms" | "email";
export type Actor = "human" | "bot";
export type Grade = "Excellent" | "Pass" | "Fail" | "—";
export type InteractionStatus =
  | "evaluated"
  | "under-review"
  | "not-evaluable"
  | "overridden"
  | "rebutted"
  | "processing"
  | "failed";

/** Checkpoint ratio shown in the list — scored / total / not-applicable. */
export interface CheckpointRatio {
  s: number;
  t: number;
  na: number;
}

export interface Interaction {
  id: string;
  detail: string; // key into the EVALUATIONS map
  channel: Channel;
  actor: Actor;
  who: string;
  customer: string;
  phone: string;
  campaign: string;
  client: string;
  template: string;
  score: number;
  grade: Grade;
  ztp: boolean;
  cp: CheckpointRatio | null;
  status: InteractionStatus;
  date: string;
  dur: string;
  lang: string;
  assignment?: string; // name of the assignment that produced this evaluation
}

export interface NavItem {
  id: string;
  label: string;
  icon: string;
  href: string;
  live?: boolean;
  badge?: number;
}

export interface NavGroup {
  group: string;
  items: NavItem[];
}

export interface CurrentUser {
  name: string;
  email: string;
  role: string;
  initials: string;
  client: string;
}

// ---- Profile (the current user's own account page) ----
export interface NotificationPref {
  id: string;
  label: string;
  desc: string;
  on: boolean;
}
export interface UserProfile {
  displayName: string;
  jobTitle: string;
  timezone: string;
  twoFactor: boolean;
  notifications: NotificationPref[];
}

// ---- Documentation site (/docs) ----
export type DocStatus = "published" | "stub";
export interface DocArticle {
  slug: string;
  title: string;
  status: DocStatus;
  /** Canonical path. Introduction lives at /docs; the rest at /docs/<slug>. */
  href: string;
}
export interface DocCategory {
  id: string;
  title: string;
  articles: DocArticle[];
}

// ---- Home ----
export interface HomeMetric {
  label: string;
  value: string;
  unit: string;
  delta: string;
  up: boolean;
  sub: string;
}
export interface ZtpFlag {
  id: string;
  agent: string;
  type: string;
  campaign: string;
  when: string;
  sev: "critical" | "high";
}
export interface QueueHealth {
  label: string;
  count: number;
  sub: string;
  tone: "info" | "warning" | "neutral";
}
export interface SavedView {
  name: string;
  count: number;
}
export interface HomeData {
  metrics: HomeMetric[];
  trend: number[];
  ztpFlags: ZtpFlag[];
  queues: QueueHealth[];
  savedViews: SavedView[];
  recents: string[];
}

// ---- Evaluation scoring tree (used from Phase B onward) ----
export type Mark = "pass" | "fail" | "na";
export type DetectorType = "rule" | "instr";

export interface Checkpoint {
  n: string;
  det: string;
  ty: DetectorType;
  or?: number; // auditor override rate % (voice records)
  w?: number; // per-checkpoint weight (text records; decorative)
  mark: Mark;
  line: number;
  na?: string;
  // computed by the scoring engine
  maxPts?: number | null;
  gotPts?: number | null;
}
export interface Parameter {
  n: string;
  w: number;
  crit?: boolean;
  ztp?: boolean;
  cps: Checkpoint[];
  // computed
  scored?: number;
  passes?: number;
  pct?: number | null;
  score?: number | null;
  share?: number;
}
export interface Category {
  n: string;
  w: number;
  params: Parameter[];
  // computed
  pct?: number | null;
  score?: number | null;
}
export interface Moment {
  n: string;
  det: string;
  ty: DetectorType;
  line: number;
  t: number; // seconds (voice) or 0 (text — anchor is message index via `line`)
}

export interface TranscriptLine {
  t: number;
  who: "agent" | "customer";
  name: string;
  text: string;
  en?: string;
}

export interface Message {
  t: string;
  dir: "in" | "out";
  who: string;
  text: string;
  en?: string;
  subject?: string;
  attach?: string[];
}

export interface TrailEntry {
  at: string;
  who: string;
  act: string;
  detail: string;
  tone: "info" | "neutral" | "purple" | "green" | "amber" | "red";
  material?: boolean;
}

interface EvaluationBase {
  id: string;
  actor: Actor;
  campaign: string;
  client: string;
  agent: string;
  customer: string;
  phone: string;
  date: string;
  dur: string;
  status: InteractionStatus;
  template: string;
  ver: string;
  lang: string;
  ztpTags: string[];
  categories: Category[];
  moments: Moment[];
  trail: TrailEntry[];
}

export interface VoiceEvaluation extends EvaluationBase {
  channel: "voice";
  durSec: number;
  wave: number[];
  transcript: TranscriptLine[];
}

export interface TextEvaluation extends EvaluationBase {
  channel: Exclude<Channel, "voice">;
  subject?: string;
  messages: Message[];
}

export type EvaluationRecord = VoiceEvaluation | TextEvaluation;

// ---- Onboarding / auth (Phase 1) ----
export type OnboardingMode = "normal" | "firstrun";

export type DemoPersona = {
  id: "returning-admin" | "new-admin" | "invite";
  label: string;
  desc: string;
  icon: string;
};

export type Role = "Admin" | "QA Manager" | "Auditor";

export type Invite = {
  token: string;
  workspace: string;
  inviterName: string;
  role: Role;
  email: string;
  /** first admin of a fresh tenant → onboarding checklist; teammate → populated Home */
  firstAdmin: boolean;
};

export type OnboardingStepId =
  | "connect"
  | "batch"
  | "template"
  | "assignment"
  | "results";

export type OnboardingStep = {
  id: OnboardingStepId;
  title: string;
  description: string;
  ctaLabel: string;
  route: string;
  icon: string;
  estMinutes: number;
};
