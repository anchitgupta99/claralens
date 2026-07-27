"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { clsx } from "@/lib/clsx";
import { DOC_CATEGORIES } from "@/lib/data/docs";

export function DocsShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [q, setQ] = useState("");

  const groups = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return DOC_CATEGORIES;
    return DOC_CATEGORIES.map((c) => ({
      ...c,
      articles: c.articles.filter((a) =>
        a.title.toLowerCase().includes(needle),
      ),
    })).filter((c) => c.articles.length > 0);
  }, [q]);

  return (
    <div className="flex min-h-screen flex-col bg-white text-fg">
      {/* Docs header */}
      <header className="sticky top-0 z-20 flex h-14 items-center gap-4 border-b border-border bg-white/90 px-5 backdrop-blur">
        <Link href="/docs" className="flex items-center gap-2">
          <span className="grid size-7 place-items-center rounded-lg bg-navy text-white">
            <Icon name="menu_book" size={17} />
          </span>
          <span className="text-[15px] font-bold text-navy">
            Claralens <span className="text-primary">Docs</span>
          </span>
        </Link>

        <div className="flex h-9 w-full max-w-[340px] items-center gap-2 rounded-[10px] border border-border bg-muted px-3 text-muted-fg">
          <Icon name="search" size={17} />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="flex-1 border-none bg-transparent text-[13px] text-fg outline-none placeholder:text-muted-fg"
            placeholder="Search docs…"
          />
        </div>

        <div className="flex-1" />

        <Link
          href="/"
          className="flex items-center gap-1.5 rounded-[10px] border border-border bg-white px-3 py-1.5 text-[13px] font-medium text-navy hover:bg-muted"
        >
          <Icon name="arrow_back" size={16} />
          Back to app
        </Link>
      </header>

      <div className="mx-auto flex w-full max-w-[1180px] flex-1 gap-8 px-5">
        {/* Index sidebar */}
        <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-60 shrink-0 overflow-y-auto py-7 md:block">
          <nav className="flex flex-col gap-6">
            {groups.map((c) => (
              <div key={c.id}>
                <div className="mb-1.5 px-2 text-[11px] font-bold uppercase tracking-[0.05em] text-faint">
                  {c.title}
                </div>
                <ul className="flex flex-col gap-px">
                  {c.articles.map((a) => {
                    const active = pathname === a.href;
                    return (
                      <li key={a.slug}>
                        <Link
                          href={a.href}
                          className={clsx(
                            "flex items-center gap-2 rounded-lg px-2 py-1.5 text-[13px]",
                            active
                              ? "bg-sb-active-bg font-medium text-sb-active-text"
                              : "text-body hover:bg-muted hover:text-title",
                          )}
                        >
                          <span className="flex-1">{a.title}</span>
                          {a.status === "stub" && (
                            <span className="rounded-full bg-muted px-1.5 py-px text-[9px] font-medium uppercase tracking-wide text-faint">
                              Soon
                            </span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
            {groups.length === 0 && (
              <div className="px-2 text-[12px] text-faint">No matches.</div>
            )}
          </nav>
        </aside>

        {/* Article */}
        <main className="min-w-0 flex-1 py-9">
          <div className="mx-auto max-w-[720px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
