"use client";

import { useState } from "react";
import { clsx } from "@/lib/clsx";
import { Icon } from "@/components/ui/Icon";
import { Chip } from "@/components/ui/Chip";
import { Card, CardHead } from "@/components/ui/Card";
import { Hint } from "@/components/ui/blocks";
import { DICTIONARIES, SEVERITY, type Term } from "@/lib/data/quality-config";

export function Dictionaries() {
  const [lang, setLang] = useState("English");
  // ephemeral working copy
  const [data, setData] = useState<Record<string, Record<string, Term[]>>>(
    () => JSON.parse(JSON.stringify(DICTIONARIES.data)),
  );
  const langData = data[lang];

  const patch = (fn: (d: Record<string, Record<string, Term[]>>) => void) =>
    setData((prev) => { const next = JSON.parse(JSON.stringify(prev)); fn(next); return next; });

  return (
    <>
      <Hint icon="menu_book" className="mb-3.5">Per-language profanity lists with severity L1–L4. Tenant lists <b>override</b> global platform lists; add your own <b>custom</b> terms.</Hint>

      <div className="mb-4 flex flex-wrap gap-1.5 border-b border-border pb-0.5">
        {DICTIONARIES.languages.map((l) => (
          <button key={l} onClick={() => setLang(l)} className={clsx("inline-flex items-center gap-1.5 rounded-t-[10px] px-3.5 py-2.5 text-[13px] font-semibold", l === lang ? "bg-sb-active-bg text-sb-active-text" : "text-body hover:bg-sb-hover-bg hover:text-sb-hover-text")}>
            <Icon name="translate" size={16} />{l}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3.5">
        {SEVERITY.map(([tier, name, tone]) => {
          const terms = langData[tier] || [];
          return (
            <Card key={tier}>
              <CardHead title={<span className="flex items-center gap-2"><Chip tone={tone}>{tier}</Chip>{name}</span>} action={<span className="text-[11px] text-faint">{terms.length} terms</span>} />
              <div className="flex flex-wrap items-center gap-2 px-5 pb-5">
                {terms.map((w, i) => (
                  <span key={i} className={clsx("inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[12.5px] ring-1", w.src === "custom" ? "bg-purple-bg text-purple-fg ring-purple-bd" : w.src === "override" ? "bg-amber-bg text-amber-fg ring-amber-bd" : "bg-muted text-title ring-border")}>
                    {w.src !== "global" && <span className="rounded bg-white/70 px-1 text-[9px] font-bold uppercase">{w.src}</span>}
                    {w.t}
                    <button onClick={() => patch((d) => { d[lang][tier].splice(i, 1); })} className="text-faint hover:text-red-fg"><Icon name="close" size={12} /></button>
                  </span>
                ))}
                <input
                  placeholder="add term + Enter"
                  onKeyDown={(e) => {
                    const v = (e.target as HTMLInputElement).value.trim();
                    if (e.key === "Enter" && v) { patch((d) => { d[lang][tier].push({ t: v, src: "custom" }); }); (e.target as HTMLInputElement).value = ""; }
                  }}
                  className="min-w-[140px] rounded-md border border-dashed border-border bg-transparent px-2 py-1 text-[12px] outline-none placeholder:text-placeholder"
                />
              </div>
            </Card>
          );
        })}
      </div>
    </>
  );
}
