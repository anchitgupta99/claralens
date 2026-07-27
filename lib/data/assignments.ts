export type AssignmentStatus = "processing" | "completed";

export interface Assignment {
  id: string;
  name: string;
  template: string;
  batchId: string;
  batchName: string;
  status: AssignmentStatus;
  evaluated: number;
  notEval: number;
  failed: number;
  created: string;
  archived?: boolean;
}

export const ASSIGNMENTS_LIST: Assignment[] = [
  { id: "ASG-221", name: "Collections Q3 audit", template: "Collections v4", batchId: "BATCH-1042", batchName: "HDFC Collections · Jul voice", status: "completed", evaluated: 8180, notEval: 210, failed: 30, created: "23 Jul" },
  { id: "ASG-220", name: "Sales calibration", template: "Outbound Sales v2", batchId: "BATCH-1041", batchName: "Airtel Sales · Jul voice", status: "processing", evaluated: 2510, notEval: 70, failed: 20, created: "23 Jul" },
  { id: "ASG-218", name: "Support email QA", template: "Support Email v1", batchId: "BATCH-1039", batchName: "ICICI Support · WhatsApp export", status: "processing", evaluated: 0, notEval: 0, failed: 0, created: "22 Jul" },
];
