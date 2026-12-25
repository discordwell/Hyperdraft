// Whether a score goes with wins, read from made-up runs whose answer is known.

import { describe, expect, it } from "vitest";
import type { RunEnd, ScoreRow } from "../src/score-read.ts";
import { clear, pairedP, pairsOf, scoreKey, verdictOf } from "../src/score-read.ts";

const seeds = Array.from({ length: 40 }, (_, i) => i);
const run = (way: string, seed: number, won: boolean, act = 3): RunEnd => ({ way, seed, result: won ? "won" : "lost", act });
const scored = (way: string, seed: number, through: number, act = 3): ScoreRow => ({ way, seed, act, hp: 50, maxHp: 70, through, throughFull: through, asks: 100 - 50 * through, fights: [{ role: "plain", case: "c", lost: [70 * (1 - through)], foes: [0], turns: [3] }] });
/** A little of the seed's own luck, the same for every way. */
const luck = (seed: number): number => (seed % 5) / 50;

const strong = seeds.map((s) => run("strong", s, s % 4 !== 0));
const weak = seeds.map((s) => run("weak", s, s % 4 === 1));

describe("a pair of ways", () => {
  // The promise of the reading: a score that knows the better way is told as one that does.
  it("is ordered as the wins are by a score that gives the better way more", () => {
    const scores = seeds.flatMap((s) => [scored("strong", s, 0.6 + luck(s) + (s % 3) / 100), scored("weak", s, 0.4 + luck(s))]);
    const pairs = pairsOf([...weak, ...strong], scores);
    expect(pairs.map((p) => [p.a, p.b])).toEqual([["strong", "weak"]]);
    expect(clear(pairs[0]!.wins)).toBe(1);
    expect(verdictOf(pairs, 3, "through")).toMatchObject({ clearPairs: 1, same: 1, against: 0 });
  });

  // 2026-12-22: 15 seeds against 6 of 60 were told as a clear difference; the chance of that between equals is 8 in 100.
  it("is judged by the exact paired test", () => {
    const sixty = Array.from({ length: 60 }, (_, i) => i);
    const pairs = pairsOf([...sixty.map((s) => run("behind", s, s >= 15 && s < 21)), ...sixty.map((s) => run("ahead", s, s < 15))], sixty.flatMap((s) => [scored("ahead", s, 0.3 + (s % 3) / 100), scored("behind", s, 0.5)]));
    expect(pairs[0]).toMatchObject({ a: "ahead", b: "behind", alone: { a: 15, b: 6 } });
    expect(verdictOf(pairs, 3, "through")).toMatchObject({ clearPairs: 0, against: 0 });
    for (const [a, b, p] of [[0, 0, 1], [5, 0, 2 / 32], [1, 5, 14 / 64]] as const) expect(pairedP(a, b)).toBeCloseTo(p, 9);
    expect(pairedP(15, 6)).toBeCloseTo(0.0784, 4);
    // More seeds than a power of two can hold.
    expect(pairedP(1000, 900)).toBeCloseTo(0.023, 2);
  });

  // 2026-12-22: the way that came to the act on lucky seeds alone had the better score, by its own mean.
  it("compares scores on the seeds where both ways came to the act, and no others", () => {
    // The weak way came to the act on the lucky seeds alone: its own mean is the higher one, seed by seed it is lower.
    const lucky = seeds.filter((s) => s < 20);
    const at = (s: number): number => (s < 20 ? 0.8 : 0.1);
    const scores = [...seeds.map((s) => scored("strong", s, at(s) + (s % 2) / 100)), ...lucky.map((s) => scored("weak", s, at(s) - 0.05))];
    const d = pairsOf([...strong, ...weak], scores)[0]!.scores.get(scoreKey(3, "through"))!;
    expect(d.n).toBe(20);
    expect(d.lo).toBeGreaterThan(0);
  });
});
