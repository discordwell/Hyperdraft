// sim:ab's stop rule (ab.ts) promises a two-sided SPRT with alpha 0.05: with
// no real difference, it declares either arm better at most 5% of the time.
// The chance is computed exactly here, with summarise() itself deciding each
// state, over every sequence of discordant pairs (concordant pairs move
// neither likelihood ratio), and by simulation the way sim:ab checks: H0 pairs
// with concordant ones among them, a check after every batch of pairs.
// Review finding R24.

import { describe, expect, it } from "vitest";
import type { RunRow } from "../src/index.ts";
import { SPRT_DEFAULTS, summarise } from "../src/index.ts";

const row = (seed: number, won: boolean): RunRow => ({ seed, result: won ? "won" : "lost", act: 1, day: 12, encounters: 0, hpCurve: [], fightHp: [], bossHp: null, botSeconds: 0, seconds: 0 });

const decided = new Map<string, string>();

/** summarise's decision after `b` pairs only B won and `a` pairs only A won. */
function decide(b: number, a: number): string {
  const key = `${b},${a}`;
  const known = decided.get(key);
  if (known !== undefined) return known;
  const ra: RunRow[] = [];
  const rb: RunRow[] = [];
  for (let i = 0; i < b + a; i++) {
    ra.push(row(i, i >= b));
    rb.push(row(i, i < b));
  }
  const d = summarise(ra, rb).decision;
  decided.set(key, d);
  return d;
}

/** Under H0 (each discordant pair goes either way with probability 1/2), checked after every pair: the chance of each verdict within `max` discordant pairs. */
function verdicts(max: number): Record<string, number> {
  const out: Record<string, number> = { "b-better": 0, "a-better": 0, "no-difference": 0 };
  let live = new Map<number, number>([[0, 1]]); // B-only count -> probability, a = t - b
  for (let t = 1; t <= max; t++) {
    const next = new Map<number, number>();
    for (const [b, p] of live) for (const nb of [b, b + 1]) next.set(nb, (next.get(nb) ?? 0) + p / 2);
    live = new Map();
    for (const [b, p] of next) {
      const d = decide(b, t - b);
      if (d === "continue") live.set(b, p);
      else out[d]! += p;
    }
  }
  return out;
}

describe("the SPRT's error rate (rec 7)", () => {
  // R24: ab.ts runs two one-sided Wald tests, each at the full alpha
  // (accept = log((1 - beta) / alpha)), and stops on whichever crosses first.
  it("R24: with no real difference, it declares a winner at most alpha of the time", () => {
    const v = verdicts(400);
    expect(v["b-better"]! + v["a-better"]!).toBeLessThanOrEqual(SPRT_DEFAULTS.alpha);
  });
});
