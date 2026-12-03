// Paired comparison of two configurations on the same seeds (auto-balance
// recs 1, 5 and 7). Runs pair by seed. The win difference is a paired mean
// with a 95% interval, and so is the HP difference (final HP, 0 for a loss).
// The stop rule is Wald's SPRT on the discordant pairs (seeds one arm won and
// the other lost), two-sided, with alpha = beta = 0.05 as rec 7 asks: H0 says
// a discordant pair goes either way with probability 1/2, H1 that B wins it
// with probability 1/2 + effect (or A does). The run stops once either H1 is
// accepted, or H0 is accepted against both.

import type { RunRow } from "./metrics.ts";

export type SprtState = "continue" | "b-better" | "a-better" | "no-difference";

export type AbSummary = {
  readonly pairs: number;
  readonly winsA: number;
  readonly winsB: number;
  /** B minus A, as a share of runs, with its 95% interval. */
  readonly winDiff: number;
  readonly winLo: number;
  readonly winHi: number;
  readonly hpDiff: number;
  readonly hpLo: number;
  readonly hpHi: number;
  /** HP as the boss case starts, B minus A, over the pairs where both reached it, with its 95% interval and the count. */
  readonly bossDiff: number;
  readonly bossLo: number;
  readonly bossHi: number;
  readonly bossPairs: number;
  /** Seeds B won and A lost, and the reverse. */
  readonly bOnly: number;
  readonly aOnly: number;
  readonly llrB: number;
  readonly llrA: number;
  readonly decision: SprtState;
};

export type SprtParams = { readonly alpha: number; readonly beta: number; readonly effect: number };

export const SPRT_DEFAULTS: SprtParams = { alpha: 0.05, beta: 0.05, effect: 0.15 };

function finalHp(r: RunRow): number {
  return r.result === "won" ? (r.hpCurve[r.hpCurve.length - 1] ?? 0) : 0;
}

function meanCi(xs: readonly number[]): { mean: number; lo: number; hi: number } {
  const n = xs.length;
  if (n === 0) return { mean: 0, lo: 0, hi: 0 };
  const mean = xs.reduce((a, b) => a + b, 0) / n;
  const variance = n < 2 ? 0 : xs.reduce((a, x) => a + (x - mean) ** 2, 0) / (n - 1);
  const half = 1.96 * Math.sqrt(variance / n);
  return { mean, lo: mean - half, hi: mean + half };
}

/** Summarises paired rows (same seed order in both). */
export function summarise(a: readonly RunRow[], b: readonly RunRow[], p: SprtParams = SPRT_DEFAULTS): AbSummary {
  if (a.length !== b.length) throw new Error("paired rows differ in length");
  const wins: number[] = [];
  const hps: number[] = [];
  const boss: number[] = [];
  let winsA = 0;
  let winsB = 0;
  let aOnly = 0;
  let bOnly = 0;
  for (let i = 0; i < a.length; i++) {
    const ra = a[i]!;
    const rb = b[i]!;
    if (ra.seed !== rb.seed) throw new Error(`pair ${i} has seeds ${ra.seed} and ${rb.seed}`);
    const wa = ra.result === "won" ? 1 : 0;
    const wb = rb.result === "won" ? 1 : 0;
    winsA += wa;
    winsB += wb;
    if (wa > wb) aOnly++;
    if (wb > wa) bOnly++;
    wins.push(wb - wa);
    hps.push(finalHp(rb) - finalHp(ra));
    if (ra.bossHp !== null && rb.bossHp !== null) boss.push(rb.bossHp - ra.bossHp);
  }
  const w = meanCi(wins);
  const h = meanCi(hps);
  const bh = meanCi(boss);
  const up = Math.log((0.5 + p.effect) / 0.5);
  const down = Math.log((0.5 - p.effect) / 0.5);
  // "B better" test: each B-only pair is evidence for H1; "A better" mirrors it.
  const llrB = bOnly * up + aOnly * down;
  const llrA = aOnly * up + bOnly * down;
  const accept = Math.log((1 - p.beta) / p.alpha);
  const reject = Math.log(p.beta / (1 - p.alpha));
  let decision: SprtState = "continue";
  if (llrB >= accept) decision = "b-better";
  else if (llrA >= accept) decision = "a-better";
  else if (llrB <= reject && llrA <= reject) decision = "no-difference";
  return { pairs: a.length, winsA, winsB, winDiff: w.mean, winLo: w.lo, winHi: w.hi, hpDiff: h.mean, hpLo: h.lo, hpHi: h.hi, bossDiff: bh.mean, bossLo: bh.lo, bossHi: bh.hi, bossPairs: boss.length, bOnly, aOnly, llrB, llrA, decision };
}

export function formatAb(s: AbSummary, labelA: string, labelB: string, p: SprtParams = SPRT_DEFAULTS): string {
  const pc = (x: number) => `${(100 * x).toFixed(1)}`;
  return [
    `A: ${labelA}`,
    `B: ${labelB}`,
    `pairs ${s.pairs}: A won ${s.winsA} (${pc(s.winsA / Math.max(1, s.pairs))}%), B won ${s.winsB} (${pc(s.winsB / Math.max(1, s.pairs))}%)`,
    `win rate B - A: ${pc(s.winDiff)} points, 95% CI [${pc(s.winLo)}, ${pc(s.winHi)}]; discordant pairs: B only ${s.bOnly}, A only ${s.aOnly}`,
    `final HP B - A: ${s.hpDiff.toFixed(2)}, 95% CI [${s.hpLo.toFixed(2)}, ${s.hpHi.toFixed(2)}]`,
    `HP as the boss starts B - A: ${s.bossDiff.toFixed(2)}, 95% CI [${s.bossLo.toFixed(2)}, ${s.bossHi.toFixed(2)}] over ${s.bossPairs} pairs that both reached it`,
    `SPRT (alpha ${p.alpha}, beta ${p.beta}, effect ${p.effect} on discordant pairs): LLR B ${s.llrB.toFixed(2)}, LLR A ${s.llrA.toFixed(2)} -> ${s.decision}`,
  ].join("\n");
}
