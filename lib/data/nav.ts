import type { NavGroup, CurrentUser } from "@/lib/types";

export const NAV: NavGroup[] = [
  {
    group: "Workspace",
    items: [
      { id: "home", label: "Home", icon: "home", href: "/", live: true },
      {
        id: "interactions",
        label: "Interactions",
        icon: "forum",
        href: "/interactions",
        live: true,
      },
      {
        id: "review",
        label: "Review",
        icon: "fact_check",
        href: "/review",
        live: true,
        badge: 14,
      },
      {
        id: "insights",
        label: "Insights",
        icon: "insights",
        href: "/insights",
        live: true,
      },
    ],
  },
  {
    group: "Configure",
    items: [
      {
        id: "quality",
        label: "Quality Setup",
        icon: "tune",
        href: "/quality",
        live: true,
      },
      {
        id: "assignment",
        label: "Assignment",
        icon: "assignment_turned_in",
        href: "/assignment",
        live: true,
      },
      {
        id: "batches",
        label: "Batches",
        icon: "dataset",
        href: "/batches",
        live: true,
      },
      {
        id: "admin",
        label: "Admin",
        icon: "shield_person",
        href: "/admin",
        live: true,
      },
    ],
  },
];

export const CURRENT_USER: CurrentUser = {
  name: "Priya Menon",
  email: "priya.menon@claritel.ai",
  role: "QA Manager",
  initials: "PM",
  client: "All clients",
};
