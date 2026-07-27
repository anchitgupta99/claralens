"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { clsx } from "@/lib/clsx";
import type { CurrentUser } from "@/lib/types";

interface MenuItem {
  id: string;
  label: string;
  icon: string;
  href?: string; // internal route (client navigation)
  external?: boolean; // open href in a new tab
  danger?: boolean;
}

/** Grouped with dividers between groups: account · help · session. */
const GROUPS: MenuItem[][] = [
  [
    { id: "profile", label: "Profile", icon: "person", href: "/profile" },
    { id: "billing", label: "Billing", icon: "receipt_long" },
  ],
  [
    {
      id: "documentation",
      label: "Documentation",
      icon: "menu_book",
      href: "/docs",
      external: true,
    },
  ],
  [{ id: "logout", label: "Logout", icon: "logout", danger: true }],
];

export function ProfileMenu({ user }: { user: CurrentUser }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function onPointerDown(e: PointerEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex items-center gap-2 rounded-[10px] px-1.5 py-1 hover:bg-white/50"
      >
        <div className="grid size-[38px] place-items-center rounded-full bg-navy text-[13px] font-bold text-white">
          {user.initials}
        </div>
        <div className="flex flex-col items-start leading-[1.15]">
          <b className="text-[13px] text-navy">{user.name}</b>
          <span className="text-[11px] font-medium text-table-purple">
            {user.role}
          </span>
        </div>
        <Icon
          name="expand_more"
          size={18}
          className={clsx(
            "text-navy transition-transform",
            open && "rotate-180",
          )}
        />
      </button>

      {open && (
        <div className="absolute right-0 top-[calc(100%+8px)] z-30 w-64 overflow-hidden rounded-2xl border border-divider bg-white shadow-pop">
          <div className="flex items-center gap-3 px-4 py-3.5">
            <div className="relative grid size-10 shrink-0 place-items-center rounded-full bg-navy text-[13px] font-bold text-white">
              {user.initials}
              <span className="absolute -bottom-px -right-px size-2.5 rounded-full border-2 border-white bg-green-fg" />
            </div>
            <div className="min-w-0">
              <div className="truncate text-[14px] font-bold text-title">
                {user.name}
              </div>
              <div className="truncate text-[12px] text-faint">
                {user.email}
              </div>
            </div>
          </div>

          <div className="px-4 pb-3">
            <span className="inline-flex items-center gap-1 rounded-full bg-purple-bg px-2.5 py-0.5 text-[11px] font-medium text-purple-fg">
              <span className="size-1.5 rounded-full bg-purple-fg" />
              {user.role}
            </span>
          </div>

          {GROUPS.map((group, gi) => (
            <div key={gi} className="border-t border-divider py-1.5">
              {group.map((item) => {
                const cls = clsx(
                  "flex w-full items-center gap-2.5 px-4 py-2 text-left text-[13px] font-medium hover:bg-muted",
                  item.danger ? "text-red-fg" : "text-body",
                );
                if (item.href) {
                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      target={item.external ? "_blank" : undefined}
                      rel={item.external ? "noopener noreferrer" : undefined}
                      onClick={() => setOpen(false)}
                      className={cls}
                    >
                      <Icon name={item.icon} size={18} />
                      <span className="flex-1">{item.label}</span>
                      {item.external && (
                        <Icon
                          name="open_in_new"
                          size={15}
                          className="text-faint"
                        />
                      )}
                    </Link>
                  );
                }
                return (
                  <button
                    key={item.id}
                    onClick={() => setOpen(false)}
                    className={cls}
                  >
                    <Icon name={item.icon} size={18} />
                    {item.label}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
