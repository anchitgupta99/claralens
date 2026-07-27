import type { HomeData } from "@/lib/types";

export const HOME: HomeData = {
  metrics: [
    { label: "Org quality score", value: "84.2", unit: "%", delta: "+1.8", up: true, sub: "vs. last week" },
    { label: "Evaluated today", value: "12,480", unit: "", delta: "+6.1", up: true, sub: "of 14,902 ingested" },
    { label: "Not-evaluable rate", value: "3.1", unit: "%", delta: "-0.4", up: true, sub: "620 excluded" },
    { label: "ZTP flags (7d)", value: "37", unit: "", delta: "+9", up: false, sub: "9 awaiting review" },
    { label: "Queue health", value: "On track", unit: "", delta: "", up: true, sub: "SLA 92% within 24h" },
    { label: "Rebuttals open", value: "8", unit: "", delta: "+3", up: false, sub: "oldest 2d" },
  ],
  trend: [79.1, 80.4, 80.0, 81.6, 82.2, 81.9, 82.8, 83.1, 82.4, 83.6, 83.9, 84.2],
  ztpFlags: [
    { id: "IX-90412", agent: "Rahul Verma", type: "Implied legal threat", campaign: "Collections · HDFC", when: "18m ago", sev: "critical" },
    { id: "IX-90388", agent: "Sana Khan", type: "Mis-selling / false promise", campaign: "Sales · Airtel Postpaid", when: "1h ago", sev: "critical" },
    { id: "IX-90355", agent: "Bot · AssistAI", type: "PII disclosure", campaign: "Support · ICICI", when: "3h ago", sev: "high" },
  ],
  queues: [
    { label: "Sampling queue", count: 42, sub: "oldest 6h", tone: "info" },
    { label: "Rebuttals", count: 8, sub: "oldest 2d", tone: "warning" },
    { label: "Not evaluable", count: 620, sub: "18 retryable", tone: "neutral" },
  ],
  savedViews: [
    { name: "Failed collections calls (voice)", count: 214 },
    { name: "Bot escalations · this week", count: 96 },
    { name: "My overrides awaiting rebuttal", count: 11 },
  ],
  recents: [
    "IX-90412 · Collections call",
    "IX-90201 · Billing dispute",
    "Airtel Postpaid campaign",
    "Rahul Verma · agent",
  ],
};
