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

/** A seeded uniform [0, 1) (mulberry32). */
function uniform(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let x = a;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Simulated sim:ab runs under H0: each pair is discordant with probability
 * `discordant`, then either arm's with probability 1/2; summarise decides
 * after every `batch` pairs, up to `cap` pairs. The share of runs naming a winner.
 */
function simulatedWinnerRate(trials: number, discordant: number, batch: number, cap: number, seed: number): number {
  const r = uniform(seed);
  let winners = 0;
  for (let t = 0; t < trials; t++) {
    let b = 0;
    let a = 0;
    for (let n = 1; n <= cap; n++) {
      if (r() < discordant) {
        if (r() < 0.5) b++;
        else a++;
      }
      if (n % batch !== 0) continue;
      const d = decide(b, a);
      if (d === "b-better" || d === "a-better") winners++;
      if (d !== "continue") break;
    }
  }
  return winners / trials;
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

  // The same by simulation, as sim:ab checks (after every pair, or every 10 and
  // 100 pairs, which is --task-size): 3000 runs each, so a rate within alpha
  // shows under alpha + 1 point (about 2.6 standard errors at 5%). Measured
  // 2026-12-03: 9.6%, 8.3% and 4.7% with each side at the full alpha; 4.8%,
  // 4.6% and 2.4% with alpha / 2 a side.
  it("R24: by simulation under no difference, it names a winner within alpha", () => {
    for (const batch of [1, 10, 100]) {
      const rate = simulatedWinnerRate(3000, 0.25, batch, 2000, 0x5eed + batch);
      expect(rate, `checked every ${batch} pairs`).toBeLessThanOrEqual(SPRT_DEFAULTS.alpha + 0.01);
    }
  });

  it("each side alone stays within alpha", () => {
    const v = verdicts(400);
    expect(v["b-better"]!).toBeLessThanOrEqual(SPRT_DEFAULTS.alpha);
    expect(v["a-better"]!).toBeLessThanOrEqual(SPRT_DEFAULTS.alpha);
  });
});
