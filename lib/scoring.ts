import type { Category, Checkpoint, Mark, Parameter } from "@/lib/types";

// ---------- mark vocabulary ----------
export const MARK_META: Record<
  Mark,
  { icon: string; tone: "green" | "red" | "muted"; label: string }
> = {
  pass: { icon: "check_circle", tone: "green", label: "Pass" },
  fail: { icon: "cancel", tone: "red", label: "Fail" },
  na: { icon: "remove", tone: "muted", label: "N/A" },
};

export const scoredCps = (cps: Checkpoint[]) => cps.filter((c) => c.mark !== "na");

/** Deep-clone the scoring tree so overrides never mutate source data. */
export function cloneCategories(cats: Category[]): Category[] {
  return cats.map((c) => ({
    ...c,
    params: c.params.map((p) => ({ ...p, cps: p.cps.map((cp) => ({ ...cp })) })),
  }));
}

/**
 * v0.2 scoring engine — annotates the tree (mutates the passed clone) and
 * returns the overall 0–100 score. Ported verbatim from the prototype.
 */
export function computeModel(cats: Category[]): number {
  let catWsum = 0;
  cats.forEach((c) => {
    if (c.params.some((p) => scoredCps(p.cps).length)) catWsum += c.w;
  });
  let overall = 0;
  cats.forEach((c) => {
    let pWsum = 0;
    c.params.forEach((p) => {
      if (scoredCps(p.cps).length) pWsum += p.w;
    });
    let catAcc = 0;
    c.params.forEach((p) => {
      const sc = scoredCps(p.cps);
      const passes = sc.filter((cp) => cp.mark === "pass").length;
      p.scored = sc.length;
      p.passes = passes;
      p.pct = sc.length ? passes / sc.length : null;
      p.score = p.pct === null ? null : Math.round(p.pct * 100);
      p.share = pWsum && sc.length ? (c.w / (catWsum || 1)) * (p.w / pWsum) : 0;
      p.cps.forEach((cp) => {
        if (cp.mark === "na") {
          cp.maxPts = null;
          cp.gotPts = null;
        } else {
          cp.maxPts = (p.share! * 100) / sc.length;
          cp.gotPts = cp.mark === "pass" ? cp.maxPts : 0;
        }
      });
      if (p.pct !== null) catAcc += p.pct * (p.w / (pWsum || 1));
    });
    c.pct = pWsum ? catAcc : null;
    c.score = c.pct === null ? null : Math.round(c.pct * 100);
    if (c.pct !== null) overall += c.pct * (c.w / (catWsum || 1));
  });
  return Math.round(overall * 100);
}

export function ztpHits(cats: Category[]): { p: Parameter; cp: Checkpoint }[] {
  const hits: { p: Parameter; cp: Checkpoint }[] = [];
  cats.forEach((c) =>
    c.params.forEach((p) => {
      if (p.ztp)
        p.cps.forEach((cp) => {
          if (cp.mark === "fail") hits.push({ p, cp });
        });
    }),
  );
  return hits;
}

export function denomOf(cats: Category[]) {
  let t = 0;
  let na = 0;
  cats.forEach((c) =>
    c.params.forEach((p) =>
      p.cps.forEach((cp) => {
        t++;
        if (cp.mark === "na") na++;
      }),
    ),
  );
  return { total: t, na, scored: t - na };
}

export function verdictOf(
  overall: number,
  ztp: boolean,
): { label: string; tone: "red" | "green"; icon: string } {
  if (ztp) return { label: "Critical fail", tone: "red", icon: "gpp_bad" };
  if (overall >= 85) return { label: "Excellent", tone: "green", icon: "verified" };
  if (overall >= 70) return { label: "Pass", tone: "green", icon: "check_circle" };
  return { label: "Fail", tone: "red", icon: "cancel" };
}
