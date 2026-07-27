import type { DetectorType } from "@/lib/types";

export interface CalibDetector {
  name: string;
  ver: string;
  ty: DetectorType;
  overrides: number;
  fp: number;
  fn: number;
  topCampaign: string;
  trend: number[];
}
export interface CalibAuditor {
  name: string;
  role: string;
  machineAgreement: number;
  vsPeers: number;
  samples: number;
  lean: "strict" | "lenient" | "balanced";
}

export const CALIBRATION: {
  detectors: CalibDetector[];
  auditors: CalibAuditor[];
} = {
  detectors: [
    { name: "Tone-monitor", ver: "v3", ty: "instr", overrides: 141, fp: 95, fn: 46, topCampaign: "Collections · HDFC", trend: [18, 20, 21, 19, 22, 23, 22] },
    { name: "Legal-threat", ver: "v2", ty: "instr", overrides: 140, fp: 120, fn: 20, topCampaign: "Collections · HDFC", trend: [26, 28, 30, 31, 33, 34, 34] },
    { name: "Offer-accuracy", ver: "v3", ty: "instr", overrides: 59, fp: 44, fn: 15, topCampaign: "Sales · Airtel Postpaid", trend: [22, 24, 25, 26, 27, 28, 28] },
    { name: "Script-adherence", ver: "v2", ty: "instr", overrides: 44, fp: 30, fn: 14, topCampaign: "Sales · Airtel Postpaid", trend: [17, 18, 19, 20, 20, 21, 21] },
    { name: "Guarantee-claim", ver: "v2", ty: "instr", overrides: 40, fp: 26, fn: 14, topCampaign: "Sales · Airtel Postpaid", trend: [15, 16, 17, 18, 18, 19, 19] },
    { name: "Enforcement-threat", ver: "v1", ty: "rule", overrides: 37, fp: 31, fn: 6, topCampaign: "Collections · HDFC", trend: [24, 26, 28, 29, 30, 31, 31] },
    { name: "PII-guard", ver: "v4", ty: "instr", overrides: 26, fp: 8, fn: 18, topCampaign: "Support · ICICI", trend: [20, 22, 24, 25, 26, 27, 27] },
    { name: "Verify-initiate", ver: "v2", ty: "instr", overrides: 22, fp: 6, fn: 16, topCampaign: "Support · ICICI", trend: [12, 13, 14, 15, 15, 15, 15] },
  ],
  auditors: [
    { name: "Karan Shah", role: "Senior Auditor", machineAgreement: 91, vsPeers: 4, samples: 510, lean: "balanced" },
    { name: "Aarav Nair", role: "Auditor", machineAgreement: 88, vsPeers: 2, samples: 420, lean: "balanced" },
    { name: "Dev Patel", role: "Auditor", machineAgreement: 85, vsPeers: 1, samples: 340, lean: "balanced" },
    { name: "Meera Iyer", role: "Auditor", machineAgreement: 79, vsPeers: -6, samples: 380, lean: "strict" },
    { name: "Sana Roy", role: "Auditor", machineAgreement: 74, vsPeers: -9, samples: 260, lean: "lenient" },
  ],
};

// avg override rate across the library, 8 weeks (rising = drift toward unreliable)
export const DETECTOR_DRIFT = [15.8, 16.2, 16.9, 17.4, 18.1, 18.6, 19.2, 19.8];

export const MOMENT_COOCCUR = [
  { a: "Urgency-pressure", b: "Customer-distress", count: 214 },
  { a: "Legal-threat", b: "Customer-distress", count: 167 },
  { a: "Overpromise", b: "Customer-skepticism", count: 98 },
  { a: "PII-exposure", b: "Customer-discomfort", count: 41 },
];
