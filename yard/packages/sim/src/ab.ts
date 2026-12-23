// Paired comparison of two configurations on the same seeds (auto-balance
// recs 1, 5 and 7). Runs pair by seed. The win difference is a paired mean
// with a 95% interval, and so are the HP differences: the headline is the HP
// when the run's last fight ended, before the case's heals (rules 96 and 101
// lift every win to near max HP, so final HP mostly repeats the win
// difference); final HP, after the heals, is beside it. A run not won scores 0
// on both. The stop rule is Wald's SPRT on the discordant pairs (seeds one arm
// won and the other lost), two-sided, with alpha = beta = 0.05 as rec 7 asks:
// H0 says a discordant pair goes either way with probability 1/2, H1 that B
// wins it with probability 1/2 + effect (or A does). It is two one-sided
// tests, B better and A better, each at alpha / 2, so with no real difference
// it names a winner at most alpha of the time in all (test/sprt.test.ts: 4.5%
// exactly when checked after every pair). The run stops once either H1 is
// accepted, or H0 is accepted against both.

import type { RunRow } from "./metrics.ts";

export type SprtState = "continue" | "b-better" | "a-better" | "no-difference";

export type AbSummary = {
  readonly pairs: number;
  readonly winsA: number;
  readonly winsB: number;
  /** Runs each arm stalled (harness.ts endAtCap): neither won nor lost, counted apart. */
  readonly stalledA: number;
  readonly stalledB: number;
  /** B minus A, as a share of runs, with its 95% interval. */
  readonly winDiff: number;
  readonly winLo: number;
  readonly winHi: number;
  /** HP when the last fight ended, before the case's heals, B minus A (0 for a run not won), with its 95% interval. */
  readonly hpDiff: number;
  readonly hpLo: number;
  readonly hpHi: number;
  /** Final HP, after the case's heals, B minus A (0 for a run not won), with its 95% interval. */
  readonly finalDiff: number;
  readonly finalLo: number;
  readonly finalHi: number;
  /** HP as the boss case starts, B minus A, over the pairs where both reached it, with its 95% interval and the count. */
  readonly bossDiff: number;
  readonly bossLo: number;
  readonly bossHi: number;
  readonly bossPairs: number;
  /** Each arm's mean deck size as the i-th boss case of a run started (a line arm starved of offers shows here). */
  readonly decksA: readonly number[];
  readonly decksB: readonly number[];
  /** Seeds B won and A lost, and the reverse. */
  readonly bOnly: number;
  readonly aOnly: number;
  readonly llrB: number;
  readonly llrA: number;
  readonly decision: SprtState;
};

export type SprtParams = { readonly alpha: number; readonly beta: number; readonly effect: number };

export const SPRT_DEFAULTS: SprtParams = { alpha: 0.05, beta: 0.05, effect: 0.15 };

/** HP when the run's last fight ended, before any heal; 0 for a run not won. */
function fightEndHp(r: RunRow): number {
  return r.result === "won" ? (r.fightHp[r.fightHp.length - 1] ?? 0) : 0;
}

/** HP as the run ended, after the last case's heals; 0 for a run not won. */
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
  const finals: number[] = [];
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
    hps.push(fightEndHp(rb) - fightEndHp(ra));
    finals.push(finalHp(rb) - finalHp(ra));
    if (ra.bossHp !== null && rb.bossHp !== null) boss.push(rb.bossHp - ra.bossHp);
  }
  const w = meanCi(wins);
  const h = meanCi(hps);
  const f = meanCi(finals);
  const bh = meanCi(boss);
  const up = Math.log((0.5 + p.effect) / 0.5);
  const down = Math.log((0.5 - p.effect) / 0.5);
  // "B better" test: each B-only pair is evidence for H1; "A better" mirrors it.
  const llrB = bOnly * up + aOnly * down;
  const llrA = aOnly * up + bOnly * down;
  // Each one-sided test at alpha / 2, so the two together hold the two-sided alpha (Wald's bounds A = (1 - beta) / alpha', B = beta / (1 - alpha')).
  const side = p.alpha / 2;
  const accept = Math.log((1 - p.beta) / side);
  const reject = Math.log(p.beta / (1 - side));
  let decision: SprtState = "continue";
  if (llrB >= accept) decision = "b-better";
  else if (llrA >= accept) decision = "a-better";
  else if (llrB <= reject && llrA <= reject) decision = "no-difference";
  const decks = (rows: readonly RunRow[]): number[] => {
    const sum: number[] = [];
    const n: number[] = [];
    for (const r of rows)
      (r.bossDecks ?? []).forEach((d, i) => {
        sum[i] = (sum[i] ?? 0) + d;
        n[i] = (n[i] ?? 0) + 1;
      });
    return sum.map((v, i) => v / n[i]!);
  };
  const stalledA = a.filter((r) => r.result === "stalled").length;
  const stalledB = b.filter((r) => r.result === "stalled").length;
  return { pairs: a.length, winsA, winsB, stalledA, stalledB, winDiff: w.mean, winLo: w.lo, winHi: w.hi, hpDiff: h.mean, hpLo: h.lo, hpHi: h.hi, finalDiff: f.mean, finalLo: f.lo, finalHi: f.hi, bossDiff: bh.mean, bossLo: bh.lo, bossHi: bh.hi, bossPairs: boss.length, decksA: decks(a), decksB: decks(b), bOnly, aOnly, llrB, llrA, decision };
}

export function formatAb(s: AbSummary, labelA: string, labelB: string, p: SprtParams = SPRT_DEFAULTS): string {
  const pc = (x: number) => `${(100 * x).toFixed(1)}`;
  return [
    `A: ${labelA}`,
    `B: ${labelB}`,
    `pairs ${s.pairs}: A won ${s.winsA} (${pc(s.winsA / Math.max(1, s.pairs))}%), B won ${s.winsB} (${pc(s.winsB / Math.max(1, s.pairs))}%)`,
    ...(s.stalledA + s.stalledB > 0 ? [`stalled (neither won nor lost): A ${s.stalledA}, B ${s.stalledB}`] : []),
    `win rate B - A: ${pc(s.winDiff)} points, 95% CI [${pc(s.winLo)}, ${pc(s.winHi)}]; discordant pairs: B only ${s.bOnly}, A only ${s.aOnly}`,
    `HP when the last fight ended (before the case's heals; 0 if not won) B - A: ${s.hpDiff.toFixed(2)}, 95% CI [${s.hpLo.toFixed(2)}, ${s.hpHi.toFixed(2)}]`,
    `final HP (after the heals; 0 if not won) B - A: ${s.finalDiff.toFixed(2)}, 95% CI [${s.finalLo.toFixed(2)}, ${s.finalHi.toFixed(2)}]`,
    `HP as the boss starts B - A: ${s.bossDiff.toFixed(2)}, 95% CI [${s.bossLo.toFixed(2)}, ${s.bossHi.toFixed(2)}] over ${s.bossPairs} pairs that both reached it`,
    ...((s.decksA ?? []).length + (s.decksB ?? []).length > 0 ? [`mean deck size as each boss starts: A ${(s.decksA ?? []).map((d) => d.toFixed(1)).join(", ") || "-"}; B ${(s.decksB ?? []).map((d) => d.toFixed(1)).join(", ") || "-"}`] : []),
    `SPRT (two-sided alpha ${p.alpha}, ${p.alpha / 2} a side; beta ${p.beta}; effect ${p.effect} on discordant pairs): LLR B ${s.llrB.toFixed(2)}, LLR A ${s.llrA.toFixed(2)} -> ${s.decision}`,
  ].join("\n");
}
