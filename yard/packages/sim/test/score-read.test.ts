// Whether a score goes with wins, read from made-up runs whose answer is known.

import { describe, expect, it } from "vitest";
import type { RunEnd, ScoreRow } from "../src/score-read.ts";
import { MEASURES, NORMAL, THROUGH, clear, est, pairedP, pairsOf, pilotsReport, report, scoreKey, verdictOf, withinWays } from "../src/score-read.ts";

const seeds = Array.from({ length: 40 }, (_, i) => i);
const run = (way: string, seed: number, won: boolean, act = 3): RunEnd => ({ way, seed, result: won ? "won" : "lost", act });
const scored = (way: string, seed: number, through: number, act = 3): ScoreRow => ({ way, seed, act, hp: 50, maxHp: 70, through, throughFull: through, asks: 100 - 50 * through, fights: [{ role: "plain", case: "c", lost: [70 * (1 - through)], foes: [0], turns: [3] }] });
/** A little of the seed's own luck, the same for every way. */
const luck = (seed: number): number => (seed % 5) / 50;

const strong = seeds.map((s) => run("strong", s, s % 4 !== 0));
const weak = seeds.map((s) => run("weak", s, s % 4 === 1));

describe("a pair of ways", () => {
  it("is ordered as the wins are by a score that gives the better way more", () => {
    const scores = seeds.flatMap((s) => [scored("strong", s, 0.6 + luck(s) + (s % 3) / 100), scored("weak", s, 0.4 + luck(s))]);
    const pairs = pairsOf([...weak, ...strong], scores);
    expect(pairs.map((p) => [p.a, p.b])).toEqual([["strong", "weak"]]);
    expect(clear(pairs[0]!.wins)).toBe(1);
    for (const m of ["through", "asks", "plain"]) expect(verdictOf(pairs, 3, m), m).toEqual({ clearPairs: 1, same: 1, sameClear: 1, level: 0, against: 0, againstClear: 0, unread: 0 });
    expect(report([...weak, ...strong], scores)).toContain("strong over weak");
  });

  it("counts against the score where it puts first the way that won less", () => {
    const scores = seeds.flatMap((s) => [scored("strong", s, 0.3 + (s % 3) / 100), scored("weak", s, 0.5)]);
    expect(verdictOf(pairsOf([...strong, ...weak], scores), 3, "through")).toEqual({ clearPairs: 1, same: 0, sameClear: 0, level: 0, against: 1, againstClear: 1, unread: 0 });
  });

  it("is neither right nor wrong where the score is one number for both: neither ever gets through", () => {
    const scores = seeds.flatMap((s) => [scored("strong", s, 0), scored("weak", s, 0)]);
    expect(verdictOf(pairsOf([...strong, ...weak], scores), 3, "through")).toMatchObject({ clearPairs: 1, same: 0, level: 1, against: 0 });
  });

  it("is judged by the exact paired test: 15 seeds against 6 of 60 are clear by the normal interval alone", () => {
    const sixty = Array.from({ length: 60 }, (_, i) => i);
    const ahead = sixty.map((s) => run("ahead", s, s < 15));
    const behind = sixty.map((s) => run("behind", s, s >= 15 && s < 21));
    const pairs = pairsOf([...behind, ...ahead], sixty.flatMap((s) => [scored("ahead", s, 0.3 + (s % 3) / 100), scored("behind", s, 0.5)]));
    expect(pairs[0]).toMatchObject({ a: "ahead", b: "behind", alone: { a: 15, b: 6 } });
    expect(verdictOf(pairs, 3, "through")).toMatchObject({ clearPairs: 0, against: 0 });
    expect(verdictOf(pairs, 3, "through", NORMAL)).toMatchObject({ clearPairs: 1, against: 1, againstClear: 1 });
    expect(report([...behind, ...ahead], [])).toContain("15 seeds against 6, p = 0.078");
  });

  it("is not judged where the wins are not clear of each other", () => {
    const even = seeds.map((s) => run("even", s, s % 4 !== 1));
    const scores = seeds.flatMap((s) => [scored("strong", s, 0.5), scored("even", s, 0.1)]);
    expect(verdictOf(pairsOf([...strong, ...even], scores), 3, "through").clearPairs).toBe(0);
  });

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

describe("runs of one way", () => {
  it("read 1 where every won run was scored above every lost one, and a half where the score is one number", () => {
    const runs = [...strong, ...weak];
    const won = new Set(runs.filter((r) => r.result === "won").map((r) => `${r.way}${r.seed}`));
    const knows = runs.map((r) => scored(r.way, r.seed, won.has(`${r.way}${r.seed}`) ? 0.9 : 0.1));
    expect(withinWays(runs, knows, 3, MEASURES["through"]!)).toMatchObject({ auc: 1, lo: 1, hi: 1, won: 40, lost: 40 });
    const flat = runs.map((r) => scored(r.way, r.seed, 0.5));
    expect(withinWays(runs, flat, 3, MEASURES["through"]!)!.auc).toBe(0.5);
  });

  it("may be asked whether they got through the act the score was taken at, whatever came after", () => {
    // None won; half of them got from act 2 to act 3, and the score knew which.
    const runs = seeds.map((s) => run("one", s, false, s % 2 === 0 ? 3 : 2));
    const scores = seeds.map((s) => scored("one", s, s % 2 === 0 ? 0.9 : 0.1, 2));
    expect(withinWays(runs, scores, 2, MEASURES["through"]!)).toBeNull();
    expect(withinWays(runs, scores, 2, MEASURES["through"]!, THROUGH)).toMatchObject({ auc: 1, won: 20, lost: 20 });
  });

  it("are never compared with another way's: a score that knows the way and not the run reads a half", () => {
    const runs = [...strong, ...weak];
    const scores = runs.map((r) => scored(r.way, r.seed, r.way === "strong" ? 0.9 : 0.1));
    expect(withinWays(runs, scores, 3, MEASURES["through"]!)!.auc).toBe(0.5);
  });
});

describe("the readings of a deck", () => {
  it("are each its own trials': plain fights, hard ones, the act's boss, and what lies past the act", () => {
    const fight = (role: "plain" | "hard" | "boss" | "ready", id: string, lost: number[]): ScoreRow["fights"][number] => ({ role, case: id, lost, foes: lost.map(() => 0), turns: lost.map(() => 3) });
    // Two plain cases, one of them on more samples: each case counts once.
    const s: ScoreRow = { ...scored("a", 1, 0.25), maxHp: 100, throughFull: 0.75, asks: 150, fights: [fight("plain", "p", [10, 10, 10]), fight("plain", "q", [30]), fight("hard", "h", [40]), fight("boss", "b", [60, 70]), fight("ready", "r", [90])] };
    const read = Object.fromEntries(Object.entries(MEASURES).map(([m, f]) => [m, f(s)]));
    expect(read).toEqual({ through: 0.25, "through, full": 0.75, asks: -1.5, plain: -0.2, hard: -0.4, boss: -0.65, ready: -0.9 });
    expect(MEASURES["ready"]!({ ...s, fights: s.fights.filter((f) => f.role !== "ready") })).toBeNull();
  });
});

describe("the two pilots", () => {
  it("are set side by side on the states both scored, beside what the runs did", () => {
    const runs = seeds.map((s) => run("one", s, false, s % 2 === 0 ? 3 : 2));
    const cheap = seeds.map((s) => scored("one", s, 0.1, 2));
    const own = [...seeds.slice(0, 10).map((s) => scored("one", s, 0.6, 2)), scored("one", 99, 0.9, 2)];
    expect(pilotsReport(runs, cheap, own).split("\n").slice(1)).toEqual(["  one, act 2: +0.10 [0.10, 0.10] 10 *; +0.60 [0.60, 0.60] 10 *; +0.50 [0.50, 0.50] 10 *; +0.50 [0.17, 0.83] 10 *; 1 more scored by the own search alone"]);
  });
});

describe("the exact paired test", () => {
  it("is the two-sided chance of so uneven a split between equals", () => {
    expect(pairedP(0, 0)).toBe(1);
    expect(pairedP(5, 5)).toBe(1);
    expect(pairedP(5, 0)).toBeCloseTo(2 / 32, 12);
    expect(pairedP(1, 5)).toBeCloseTo((2 * (1 + 6)) / 64, 12);
    expect(pairedP(15, 6)).toBeCloseTo(0.0784, 4);
    // Far more seeds than a power of two can hold: still a number, and symmetric.
    expect(pairedP(1000, 900)).toBeCloseTo(pairedP(900, 1000), 12);
    expect(pairedP(1000, 900)).toBeGreaterThan(0.01);
    expect(pairedP(1000, 900)).toBeLessThan(0.05);
  });
});

describe("a mean", () => {
  it("has the normal interval, and none from one value", () => {
    expect(est([1])).toBeNull();
    const e = est([0, 1, 0, 1])!;
    expect(e.mean).toBe(0.5);
    expect(e.hi - e.mean).toBeCloseTo((1.96 * Math.sqrt(1 / 3)) / 2, 10);
    expect(clear(e)).toBe(0);
  });
});
