import type { Channel, EvaluationRecord, Grade, InteractionStatus } from "@/lib/types";

export interface CrmProfile {
  customerId: string;
  product: string;
  since: string;
  value: { label: string; amount: string };
  csat: string;
  risk: { tier: string; tone: "red" | "amber" | "green" };
  openTickets: number;
  tags: string[];
  lastContact: string;
}

export interface HistoryItem {
  id?: string;
  date: string;
  channel: Channel;
  campaign: string;
  agent: string;
  score?: number;
  grade?: Grade;
  status: InteractionStatus;
  note: string;
}

type Segment = "collections" | "sales" | "support";

function segmentOf(ev: EvaluationRecord): Segment {
  const c = ev.campaign.toLowerCase();
  if (c.includes("collection")) return "collections";
  if (c.includes("sales")) return "sales";
  return "support";
}

const CRM: Record<Segment, CrmProfile> = {
  collections: {
    customerId: "CUS-40118", product: "Credit Card ••4821", since: "Mar 2021",
    value: { label: "Outstanding", amount: "₹42,000" }, csat: "3.8 / 5",
    risk: { tier: "High", tone: "red" }, openTickets: 2,
    tags: ["At-risk", "Payment plan active"], lastContact: "Today",
  },
  sales: {
    customerId: "CUS-52207", product: "Postpaid ₹499", since: "Jul 2019",
    value: { label: "ARPU", amount: "₹512 / mo" }, csat: "4.2 / 5",
    risk: { tier: "Low", tone: "green" }, openTickets: 0,
    tags: ["Upgrade offered"], lastContact: "Today",
  },
  support: {
    customerId: "CUS-33915", product: "Savings + Debit Card", since: "Jan 2018",
    value: { label: "Relationship value", amount: "₹8.4L" }, csat: "4.0 / 5",
    risk: { tier: "Medium", tone: "amber" }, openTickets: 1,
    tags: ["Dispute open"], lastContact: "Today",
  },
};

const HISTORY: Record<Segment, HistoryItem[]> = {
  collections: [
    { id: "IX-90341", date: "22 Jul", channel: "whatsapp", campaign: "Collections · HDFC", agent: "Rahul Verma", score: 88, grade: "Excellent", status: "evaluated", note: "Shared 3-instalment plan" },
    { date: "15 Jul", channel: "voice", campaign: "Collections · HDFC", agent: "Neha Joshi", score: 77, grade: "Pass", status: "evaluated", note: "Payment reminder call" },
    { date: "2 Jul", channel: "voice", campaign: "Collections · HDFC", agent: "Rahul Verma", status: "not-evaluable", note: "Call dropped at 0:12" },
    { date: "18 Jun", channel: "sms", campaign: "Collections · HDFC", agent: "Bot · AssistAI", score: 76, grade: "Pass", status: "evaluated", note: "Automated due-date reminder" },
  ],
  sales: [
    { id: "IX-90297", date: "22 Jul", channel: "voice", campaign: "Sales · Airtel Postpaid", agent: "Sana Khan", score: 82, grade: "Pass", status: "rebutted", note: "Upgrade pitch — consent disputed" },
    { date: "10 Jun", channel: "voice", campaign: "Sales · Airtel Postpaid", agent: "Imran Sheikh", score: 79, grade: "Pass", status: "overridden", note: "Retention offer accepted" },
    { date: "2 May", channel: "email", campaign: "Sales · Airtel Postpaid", agent: "—", status: "evaluated", note: "Plan brochure sent" },
  ],
  support: [
    { id: "IX-90285", date: "22 Jul", channel: "voice", campaign: "Support · ICICI", agent: "Deepa Rao", score: 86, grade: "Excellent", status: "evaluated", note: "Card block + reissue" },
    { date: "20 Jul", channel: "whatsapp", campaign: "Support · ICICI", agent: "Bot · AssistAI", score: 76, grade: "Pass", status: "evaluated", note: "Balance enquiry" },
    { date: "12 Jul", channel: "email", campaign: "Support · ICICI", agent: "Deepa Rao", score: 100, grade: "Excellent", status: "evaluated", note: "Statement dispute resolved" },
  ],
};

export const crmFor = (ev: EvaluationRecord): CrmProfile => CRM[segmentOf(ev)];
export const historyFor = (ev: EvaluationRecord): HistoryItem[] => HISTORY[segmentOf(ev)];

export function initialsOf(name: string): string {
  return name
    .replace(/[^a-zA-Z. ]/g, "")
    .split(/[.\s]+/)
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
