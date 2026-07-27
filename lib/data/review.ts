import type { Grade } from "@/lib/types";

export type Sla = "on-track" | "due-soon" | "breached";

export interface SamplingRow {
  id: string;
  detail: string;
  agent: string;
  customer: string;
  score: number;
  grade: Grade;
  ztp: boolean;
  rule: string;
  assignedTo: string;
  age: string;
  sla: Sla;
}

export interface RebuttalRow {
  id: string;
  detail: string;
  agent: string;
  campaign: string;
  originalScore: number;
  reason: string;
  disputed: string[];
  submitted: string;
  entry: string;
  status: "open" | "ignored";
}

export const SAMPLING: SamplingRow[] = [
  { id: "IX-90412", detail: "collections", agent: "Rahul Verma", customer: "A. Deshpande", score: 84, grade: "Fail", ztp: true, rule: "100% of ZTP-flagged", assignedTo: "Aarav Nair", age: "6h", sla: "due-soon" },
  { id: "IX-90388", detail: "sales", agent: "Sana Khan", customer: "M. Iyer", score: 63, grade: "Fail", ztp: true, rule: "100% of ZTP-flagged", assignedTo: "Meera Iyer", age: "5h", sla: "on-track" },
  { id: "IX-90355", detail: "support", agent: "Bot · AssistAI", customer: "R. Nair", score: 53, grade: "Fail", ztp: true, rule: "100% of ZTP-flagged", assignedTo: "Karan Shah", age: "9h", sla: "due-soon" },
  { id: "IX-90344", detail: "support", agent: "Deepa Rao", customer: "S. Gupta", score: 91, grade: "Excellent", ztp: false, rule: "5% of passes", assignedTo: "Aarav Nair", age: "3h", sla: "on-track" },
  { id: "IX-90270", detail: "collections", agent: "Rahul Verma", customer: "J. Thomas", score: 90, grade: "Excellent", ztp: false, rule: "5% of passes", assignedTo: "Dev Patel", age: "1d 2h", sla: "breached" },
  { id: "IX-90261", detail: "support", agent: "Bot · AssistAI", customer: "N. Pillai", score: 68, grade: "Fail", ztp: false, rule: "10% of fails", assignedTo: "Sana Roy", age: "7h", sla: "on-track" },
  { id: "IX-90237", detail: "collections", agent: "Neha Joshi", customer: "G. Reddy", score: 77, grade: "Pass", ztp: false, rule: "10% of fails", assignedTo: "Meera Iyer", age: "4h", sla: "on-track" },
  { id: "IX-90285", detail: "support", agent: "Deepa Rao", customer: "V. Kulkarni", score: 86, grade: "Pass", ztp: false, rule: "5% of passes", assignedTo: "Unassigned", age: "2h", sla: "on-track" },
];

export const REBUTTALS: RebuttalRow[] = [
  { id: "IX-90297", detail: "sales", agent: "Sana Khan", campaign: "Sales · Airtel Postpaid", originalScore: 82, reason: "Consent was clearly captured — the deduction is unfair.", disputed: ["Consent capture"], submitted: "22 Jul", entry: "Agent portal (API)", status: "open" },
  { id: "IX-90330", detail: "sales", agent: "Imran Sheikh", campaign: "Sales · Airtel Postpaid", originalScore: 79, reason: "Customer objection was handled per the approved script.", disputed: ["Objection handling"], submitted: "22 Jul", entry: "Agent portal (API)", status: "open" },
  { id: "IX-90237", detail: "collections", agent: "Neha Joshi", campaign: "Collections · HDFC", originalScore: 77, reason: "I did confirm the follow-up date at 5:20.", disputed: ["Closing & next steps"], submitted: "22 Jul", entry: "Team-lead entry", status: "open" },
  { id: "IX-90412", detail: "collections", agent: "Rahul Verma", campaign: "Collections · HDFC", originalScore: 84, reason: "The reminder about legal was factual, not a threat.", disputed: ["No threats or harassment", "Empathy & tone"], submitted: "23 Jul", entry: "Agent portal (API)", status: "open" },
  { id: "IX-90261", detail: "support", agent: "Team · AssistAI", campaign: "Support · ICICI", originalScore: 68, reason: "Bot followed the verified-line policy correctly.", disputed: ["Identity verification"], submitted: "21 Jul", entry: "Team-lead entry", status: "open" },
];
