"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { PageHead } from "@/components/ui/PageHead";
import { ButtonLink } from "@/components/ui/Button";
import { Card, CardHead } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";
import { AreaChart } from "@/components/ui/AreaChart";
import { HOME } from "@/lib/data/home";
import { CURRENT_USER } from "@/lib/data/nav";

const QUEUE_TONE = {
  info: { tone: "blue", label: "Active" },
  warning: { tone: "amber", label: "Attention" },
  neutral: { tone: "neutral", label: "Backlog" },
} as const;

export function PopulatedHome({ topSlot }: { topSlot?: React.ReactNode }) {
  const firstName = CURRENT_USER.name.split(" ")[0];
  const [today, setToday] = useState("");
  useEffect(() => {
    // Deriving the date on the client only avoids an SSR/client hydration mismatch across local midnight.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setToday(new Date().toDateString());
  }, []);

  return (
    <>
      {topSlot}
      <PageHead
        title={`Good morning, ${firstName}`}
        sub={`Here's the quality picture across all clients — ${today}`}
        actions={
          <>
            <ButtonLink variant="ghost" icon="insights" href="/insights">
              Open Insights
            </ButtonLink>
            <ButtonLink icon="forum" href="/interactions">
              Browse interactions
            </ButtonLink>
          </>
        }
      />

      {/* metric cards */}
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {HOME.metrics.map((m) => (
          <div
            key={m.label}
            className="rounded-2xl border border-border bg-white p-4 shadow-e1"
          >
            <div className="text-xs font-medium text-body">{m.label}</div>
            <div className="mt-1.5 text-[26px] font-bold tracking-[-0.5px] text-title">
              {m.value}
              {m.unit && (
                <span className="ml-px text-[15px] font-medium text-body">
                  {m.unit}
                </span>
              )}
            </div>
            <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-faint">
              {m.delta && (
                <span
                  className={
                    m.up
                      ? "inline-flex items-center gap-0.5 font-semibold text-green-fg"
                      : "inline-flex items-center gap-0.5 font-semibold text-red-fg"
                  }
                >
                  <Icon name={m.up ? "trending_up" : "trending_down"} size={14} />
                  {m.delta}
                </span>
              )}
              <span>{m.sub}</span>
            </div>
          </div>
        ))}
      </div>

      {/* main grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[2fr_1fr]">
        {/* left column */}
        <div className="flex flex-col gap-4">
          <Card>
            <CardHead
              title="Org quality score — 12 weeks"
              action={
                <Link
                  href="/insights"
                  className="flex items-center gap-0.5 text-[13px] font-medium text-primary hover:underline"
                >
                  Insights
                  <Icon name="chevron_right" size={16} />
                </Link>
              }
            />
            <div className="px-5 pb-5">
              <AreaChart data={HOME.trend} />
            </div>
          </Card>

          <Card>
            <CardHead
              title={
                <>
                  ZTP flags awaiting review
                  <Chip tone="red" className="ml-1.5">
                    {HOME.ztpFlags.length} new
                  </Chip>
                </>
              }
              action={
                <Link
                  href="/interactions"
                  className="flex items-center gap-0.5 text-[13px] font-medium text-primary hover:underline"
                >
                  View all
                  <Icon name="chevron_right" size={16} />
                </Link>
              }
            />
            <div>
              {HOME.ztpFlags.map((f) => (
                <Link
                  key={f.id}
                  href={`/interactions/${f.id}`}
                  className="flex items-center gap-3 border-b border-divider px-5 py-3 last:border-none hover:bg-[#fafafd]"
                >
                  <Chip tone={f.sev === "critical" ? "red" : "amber"} icon="gpp_bad">
                    ZTP
                  </Chip>
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-semibold text-title">
                      {f.type}
                    </div>
                    <div className="mt-px text-[11.5px] text-body">
                      {f.agent} · {f.campaign}
                    </div>
                  </div>
                  <div className="whitespace-nowrap text-[11px] text-faint">
                    {f.when}
                  </div>
                  <Icon name="chevron_right" className="text-placeholder" />
                </Link>
              ))}
            </div>
          </Card>
        </div>

        {/* right column */}
        <div className="flex flex-col gap-4">
          <Card>
            <CardHead title="Queue health" />
            <div>
              {HOME.queues.map((q) => {
                const meta = QUEUE_TONE[q.tone];
                return (
                  <div
                    key={q.label}
                    className="flex items-center justify-between border-b border-divider px-5 py-3.5 last:border-none"
                  >
                    <div>
                      <div className="text-[13px] font-semibold text-title">
                        {q.label}
                      </div>
                      <div className="mt-px text-[11.5px] text-body">{q.sub}</div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[22px] font-bold text-title">
                        {q.count}
                      </span>
                      <Chip tone={meta.tone}>{meta.label}</Chip>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card>
            <CardHead
              title="Saved views"
              action={
                <Link
                  href="/interactions"
                  className="flex items-center gap-0.5 text-[13px] font-medium text-primary hover:underline"
                >
                  Manage
                  <Icon name="chevron_right" size={16} />
                </Link>
              }
            />
            <div>
              {HOME.savedViews.map((v) => (
                <Link
                  key={v.name}
                  href="/interactions"
                  className="flex items-center gap-2.5 border-b border-divider px-5 py-[11px] text-[13px] font-medium text-title last:border-none hover:bg-[#fafafd]"
                >
                  <Icon name="bookmark" size={17} className="text-table-purple" />
                  {v.name}
                  <span className="ml-auto text-xs font-semibold text-faint">
                    {v.count}
                  </span>
                </Link>
              ))}
            </div>
          </Card>

          <Card>
            <CardHead title="Recently opened" />
            <div>
              {HOME.recents.map((r) => (
                <Link
                  key={r}
                  href="/interactions"
                  className="flex items-center gap-2.5 border-b border-divider px-5 py-[11px] text-[13px] font-medium text-title last:border-none hover:bg-[#fafafd]"
                >
                  <Icon name="history" size={17} className="text-table-purple" />
                  {r}
                </Link>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
