// Reading the shipped expert's runs on the anchor against what was measured on the build the owner played
// (BUILD.md E2): its wins, and its reach through Act 1, each with Wilson's 95% interval. Pure; bin/baseline.ts plays
// the runs and prints these lines.

export type Count = { readonly k: number; readonly n: number };
export type Interval = { readonly p: number; readonly lo: number; readonly hi: number };

/** Wilson's 95% interval for k of n. */
export function wilson({ k, n }: Count): Interval {
  if (n === 0) return { p: NaN, lo: NaN, hi: NaN };
  const p = k / n;
  const z = 1.96;
  const den = 1 + (z * z) / n;
  const centre = (p + (z * z) / (2 * n)) / den;
  const half = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / den;
  return { p, lo: Math.max(0, centre - half), hi: Math.min(1, centre + half) };
}

/**
 * Newcombe's 95% interval for the difference of two independent shares, a minus b, from their Wilson intervals
 * (his method 10). The two samples are runs on different builds, so they are not paired even on the same seeds.
 */
export function difference(a: Count, b: Count): Interval {
  const x = wilson(a);
  const y = wilson(b);
  const d = x.p - y.p;
  return { p: d, lo: d - Math.hypot(x.p - x.lo, y.hi - y.p), hi: d + Math.hypot(x.hi - x.p, y.p - y.lo) };
}

/** One whole run as the sim's RunRow gives it: the act it ended in (a won run ends in the last act). */
export type Run = { readonly seed: number; readonly result: "won" | "lost" | "capped" | "stalled"; readonly act: number };

export type Reading = {
  readonly runs: number;
  readonly won: number;
  /** Runs that beat Act 1's boss: won, or ended in Act 2 or later. */
  readonly throughAct1: number;
  readonly reachedAct3: number;
  /** Runs that ended (won, lost or capped) in Acts 1, 2 and 3. */
  readonly endedIn: readonly [number, number, number];
  readonly capped: number;
};

export function tally(runs: readonly Run[]): Reading {
  const endedIn: [number, number, number] = [0, 0, 0];
  let won = 0;
  let capped = 0;
  for (const r of runs) {
    if (r.act < 1 || r.act > 3) throw new Error(`run ${r.seed} ended in act ${r.act}`);
    endedIn[r.act - 1]!++;
    if (r.result === "won") won++;
    // A run cut off at a cap, stalled or not, is neither won nor lost (sim harness.ts endAtCap).
    if (r.result === "capped" || r.result === "stalled") capped++;
  }
  return { runs: runs.length, won, throughAct1: endedIn[1] + endedIn[2], reachedAct3: endedIn[2], endedIn, capped };
}

/** What was measured on the build itself: the counts, over the same seeds. */
export type Measured = { readonly runs: number; readonly won: number; readonly throughAct1: number };

export type Line = {
  readonly what: "wins" | "through Act 1";
  readonly now: Count;
  readonly then: Count;
  readonly nowCi: Interval;
  readonly thenCi: Interval;
  /** Now minus then. */
  readonly diff: Interval;
  /** Whether now's share falls inside then's interval: the unit's test (BUILD.md E2). */
  readonly inside: boolean;
};

export function compare(r: Reading, m: Measured): readonly Line[] {
  const line = (what: Line["what"], now: Count, then: Count): Line => {
    const nowCi = wilson(now);
    const thenCi = wilson(then);
    return { what, now, then, nowCi, thenCi, diff: difference(now, then), inside: nowCi.p >= thenCi.lo && nowCi.p <= thenCi.hi };
  };
  return [line("wins", { k: r.won, n: r.runs }, { k: m.won, n: m.runs }), line("through Act 1", { k: r.throughAct1, n: r.runs }, { k: m.throughAct1, n: m.runs })];
}

const pc = (x: number, digits = 1) => `${(100 * x).toFixed(digits)}%`;

export function formatLine(l: Line): string {
  const d = l.diff;
  return [
    `${l.what}: ${l.now.k} of ${l.now.n} (${pc(l.nowCi.p)}, 95% ${pc(l.nowCi.lo)} to ${pc(l.nowCi.hi)});`,
    `on the build ${l.then.k} of ${l.then.n} (${pc(l.thenCi.p)}, 95% ${pc(l.thenCi.lo)} to ${pc(l.thenCi.hi)});`,
    `now minus then ${d.p >= 0 ? "+" : ""}${pc(d.p)} (95% ${pc(d.lo)} to ${pc(d.hi)});`,
    l.inside ? "inside" : "OUTSIDE",
  ].join(" ");
}
