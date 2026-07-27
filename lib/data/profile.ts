import type { UserProfile } from "@/lib/types";

export const TIMEZONES = [
  "Asia/Kolkata",
  "Asia/Dubai",
  "Europe/London",
  "Europe/Berlin",
  "America/New_York",
  "America/Los_Angeles",
];

/** Dummy account record for the current user (see CURRENT_USER in nav.ts). */
export const USER_PROFILE: UserProfile = {
  displayName: "Priya Menon",
  jobTitle: "QA Manager",
  timezone: "Asia/Kolkata",
  twoFactor: false,
  notifications: [
    {
      id: "assigned",
      label: "Evaluation assigned to me",
      desc: "When a call or chat is routed to you for review.",
      on: true,
    },
    {
      id: "digest",
      label: "Weekly quality digest",
      desc: "A Monday summary of scores, ZTP flags, and trends.",
      on: true,
    },
    {
      id: "rebuttals",
      label: "Rebuttal responses",
      desc: "When an agent responds to a score you raised.",
      on: false,
    },
    {
      id: "calibration",
      label: "Calibration reminders",
      desc: "Before a scheduled calibration session starts.",
      on: true,
    },
  ],
};
