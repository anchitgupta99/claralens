"use client";

import { useState } from "react";
import { PageHead } from "@/components/ui/PageHead";
import { Button } from "@/components/ui/Button";
import { Card, CardHead } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";
import { AreaChart } from "@/components/ui/AreaChart";
import { SubTabs, type TabDef } from "@/components/ui/SubTabs";
import { MiniMetric, TrackRow } from "@/components/ui/blocks";
import { ChannelBadge } from "@/components/ui/Badges";
import { useToast } from "@/components/ui/Toast";
import { INSIGHTS } from "@/lib/data/insights";
import {
  DETECTORS,
  DETECTOR_TOTAL,
  OVERRIDE_THRESHOLD,
  detectorHealth,
} from "@/lib/data/detectors";
import { DETECTOR_DRIFT, MOMENT_COOCCUR } from "@/lib/data/calibration";
import { scoreColor } from "@/lib/format";
import type { Channel } from "@/lib/types";

const LENSES: TabDef[] = [
  { id: "overview", label: "Overview", icon: "dashboard" },
  { id: "agents", label: "Agents & Teams", icon: "groups", soon: true },
  { id: "bots", label: "Bots", icon: "smart_toy", soon: true },
  { id: "channels", label: "Channels", icon: "hub", soon: true },
  { id: "trends", label: "Quality Trends", icon: "query_stats", soon: true },
  { id: "detector", label: "Detector health", icon: "sensors" },
  { id: "reports", label: "Reports", icon: "description", soon: true },
];
const LIVE = new Set(["overview", "detector"]);

export function InsightsView() {
  const toast = useToast();
  const [lens, setLens] = useState("overview");

  return (
    <>
      <PageHead
        title="Insights"
        sub="Lenses over the same corpus — every chart drills into a filtered list"
        actions={
          <Button variant="ghost" icon="calendar_month">
            Last 7 days
          </Button>
        }
      />
      <SubTabs
        tabs={LENSES}
        active={lens}
        onChange={(id) =>
          LIVE.has(id)
            ? setLens(id)
            : toast(
                `${LENSES.find((l) => l.id === id)?.label} lens — coming in a later phase`,
                "schedule",
              )
        }
      />
      {lens === "detector" ? <DetectorHealth /> : <Overview />}
    </>
  );
}

function Overview() {
  const d = INSIGHTS.overview;
  const maxV = Math.max(...d.volume.map((v) => v.total));
  const maxBh = Math.max(d.botVsHuman.human, d.botVsHuman.bot);
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {/* volume vs quality */}
      <Card className="lg:col-span-2">
        <CardHead title="Volume vs. quality — daily" />
        <div className="flex items-end gap-4 px-6 pb-3 pt-2" style={{ height: 200 }}>
          {d.volume.map((v) => (
            <div key={v.d} className="flex flex-1 flex-col items-center gap-1.5">
              <div className="flex w-full max-w-[54px] flex-1 flex-col justify-end">
                <div
                  className="w-full rounded-t-md bg-[#e2ddf6]"
                  style={{ height: `${((v.total - v.pass) / maxV) * 100}%` }}
                  title={`${v.d}: ${v.total.toLocaleString()} total`}
                />
                <div
                  className="w-full rounded-b-md bg-gradient-to-b from-primary to-indigo"
                  style={{ height: `${(v.pass / maxV) * 100}%` }}
                  title={`${v.pass.toLocaleString()} passing`}
                />
              </div>
              <div className="text-[11px] text-faint">{v.d}</div>
            </div>
          ))}
        </div>
        <div className="flex gap-4 px-5 pb-4 text-[11px] text-body">
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded bg-indigo" /> Passing quality
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded bg-[#e2ddf6]" /> Below threshold
          </span>
        </div>
      </Card>

      {/* bot vs human */}
      <Card>
        <CardHead title="Bot vs. human quality" />
        <div className="flex items-end justify-center gap-12 px-5 pb-6 pt-2">
          {[
            { label: "Human", icon: "person", val: d.botVsHuman.human, grad: "from-primary to-table-purple" },
            { label: "Bot", icon: "smart_toy", val: d.botVsHuman.bot, grad: "from-[#60a5fa] to-blue-fg" },
          ].map((b) => (
            <div key={b.label} className="flex flex-col items-center gap-2">
              <div
                className={`flex w-16 items-start justify-center rounded-t-md bg-gradient-to-b ${b.grad} pt-1.5 text-[13px] font-bold text-white`}
                style={{ height: `${(b.val / 100) * 150}px` }}
              >
                {b.val}
              </div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-title">
                <Icon name={b.icon} size={16} />
                {b.label}
              </div>
            </div>
          ))}
        </div>
        <span className="sr-only">{maxBh}</span>
      </Card>

      {/* ZTP trend */}
      <Card>
        <CardHead title="ZTP flags — 7-day trend" />
        <div className="px-5 pb-5 pt-3">
          <AreaChart data={d.ztpTrend} width={420} height={140} stroke="#dc3545" fill="#fff5f5" />
        </div>
      </Card>

      {/* channels */}
      <Card className="lg:col-span-2">
        <CardHead
          title={
            <>
              Quality by channel
              <Chip tone="purple" className="ml-1.5">
                New in v1
              </Chip>
            </>
          }
        />
        <div className="pb-3">
          {d.channels.map((c) => (
            <TrackRow
              key={c.ch}
              name={<ChannelBadge channel={c.ch.toLowerCase() as Channel} />}
              pct={c.score}
              fillColor={scoreColor(c.score / 100)}
              score={c.score.toFixed(1)}
              scoreColor={scoreColor(c.score / 100)}
              vol={`${c.vol} vol`}
            />
          ))}
        </div>
      </Card>
    </div>
  );
}

function DetectorHealth() {
  const unreliable = DETECTORS.filter((d) => d.orr >= OVERRIDE_THRESHOLD).length;
  const stale = DETECTORS.filter((d) => detectorHealth(d).includes("stale")).length;
  const unused = DETECTORS.filter((d) => detectorHealth(d).includes("unused")).length;
  const moments = DETECTORS.filter((d) => !d.assigned);
  const topOverridden = [...DETECTORS].sort((a, b) => b.orr - a.orr).slice(0, 6);
  const maxFires = Math.max(...moments.map((m) => m.fires), 1);
  const topMoments = [...moments].sort((a, b) => b.fires - a.fires).slice(0, 4);

  return (
    <>
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MiniMetric label="Live detectors" value={DETECTOR_TOTAL} icon="sensors" />
        <MiniMetric label="Unreliable" value={unreliable} sub="override rate ≥ 20%" icon="gpp_maybe" />
        <MiniMetric label="Stale" value={stale} sub="no fire in 30 days" icon="hourglass_bottom" />
        <MiniMetric label="Unused" value={unused} sub="in no template, 0 fires" icon="block" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="lg:col-span-2">
          <CardHead
            title="Average override rate — 8-week drift"
            action={<Chip tone="amber">rising</Chip>}
          />
          <div className="px-5 pb-3 pt-3">
            <AreaChart data={DETECTOR_DRIFT} width={860} height={150} stroke="#c2750a" fill="rgba(194,117,10,.12)" />
          </div>
          <p className="px-5 pb-4 text-xs text-body">
            Rising average override rate means detectors are drifting toward
            unreliable — a signal to recalibrate.
          </p>
        </Card>

        <Card>
          <CardHead title="Most-overridden detectors" />
          <div className="pb-3">
            {topOverridden.map((d) => (
              <TrackRow
                key={d.id}
                name={`${d.name} ${d.ver}`}
                pct={Math.min(100, (d.orr / 40) * 100)}
                fillClass="bg-gradient-to-r from-[#e6b538] to-red-fg"
                score={`${d.orr}%`}
                scoreColor="#666"
              />
            ))}
          </div>
        </Card>

        <Card>
          <CardHead title="Moments — frequency & co-occurrence" />
          <div className="pb-1">
            {topMoments.map((m) => (
              <TrackRow
                key={m.id}
                name={`${m.name} ${m.ver}`}
                pct={(m.fires / maxFires) * 100}
                fillColor="#7c6cd6"
                score={m.fires.toLocaleString()}
                scoreColor="#666"
              />
            ))}
          </div>
          <div className="px-5 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-[0.04em] text-faint">
            Frequently co-occurring
          </div>
          <div className="px-5 pb-4">
            {MOMENT_COOCCUR.map((p) => (
              <div
                key={p.a + p.b}
                className="flex items-center justify-between border-b border-divider py-2 text-[12.5px] text-title last:border-none"
              >
                <span>
                  {p.a} + {p.b}
                </span>
                <span className="font-mono text-body">{p.count.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}
