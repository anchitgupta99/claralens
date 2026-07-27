"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "@/lib/clsx";
import { Icon } from "@/components/ui/Icon";
import { NAV } from "@/lib/data/nav";
import type { NavItem } from "@/lib/types";

function isActive(pathname: string, item: NavItem): boolean {
  if (item.href === "/") return pathname === "/";
  return pathname === item.href || pathname.startsWith(item.href + "/");
}

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 z-30 flex h-screen w-sidebar shrink-0 flex-col border-r border-border bg-white px-3 py-4">
      {/* brand */}
      <div className="flex items-center gap-2.5 px-2 pb-[18px] pt-1.5">
        <div className="grid size-[34px] shrink-0 place-items-center rounded-[10px] bg-gradient-to-br from-navy to-primary text-white shadow-e2">
          <Icon name="graphic_eq" filled size={20} />
        </div>
        <div className="text-[17px] font-bold leading-tight tracking-[-0.3px] text-navy">
          Claralens
          <small className="block text-[10px] font-normal uppercase tracking-[0.5px] text-faint">
            Quality Intelligence
          </small>
        </div>
      </div>

      {/* nav groups */}
      <nav className="flex-1 overflow-y-auto">
        {NAV.map((group) => (
          <div key={group.group} className="mt-2.5">
            <div className="px-2.5 pb-1 pt-2 text-[9px] font-medium uppercase tracking-[0.12em] text-sb-group">
              {group.group}
            </div>
            {group.items.map((item) => {
              const active = isActive(pathname, item);
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className={clsx(
                    "relative mb-0.5 flex items-center gap-3 rounded-[10px] px-2.5 py-[9px] text-sm transition-colors",
                    active
                      ? "bg-sb-active-bg font-medium text-sb-active-text before:absolute before:-left-3 before:bottom-2 before:top-2 before:w-[3px] before:rounded-r-[3px] before:bg-sb-active-text before:content-['']"
                      : "font-normal text-body hover:bg-sb-hover-bg hover:text-sb-hover-text",
                  )}
                >
                  <Icon
                    name={item.icon}
                    filled={active}
                    size={20}
                    className={active ? "text-sb-active-text" : "text-muted-fg"}
                  />
                  <span>{item.label}</span>
                  {item.live === false ? (
                    <span className="ml-auto rounded-full bg-muted px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.04em] text-faint">
                      soon
                    </span>
                  ) : item.badge ? (
                    <span className="ml-auto grid h-[18px] min-w-5 place-items-center rounded-full bg-table-purple px-1.5 text-[11px] font-bold text-white">
                      {item.badge}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* foot — superadmin marker */}
      <div className="mt-auto border-t border-divider pt-3">
        <Link
          href="/superadmin"
          className="flex items-center gap-2.5 rounded-[10px] px-2.5 py-[9px] text-[13px] text-faint transition-colors hover:bg-sb-hover-bg hover:text-sb-hover-text"
        >
          <Icon name="admin_panel_settings" size={19} />
          Superadmin shell
        </Link>
      </div>
    </aside>
  );
}
