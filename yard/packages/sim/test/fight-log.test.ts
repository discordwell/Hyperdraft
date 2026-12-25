// The fight log (src/fight-log.ts) reads each fight from the events `step` returned. It is held against what it does not
// read, the harness's own books, and against two arms that differ by a known amount.

import { expect, it } from "vitest";
import { noir } from "./fixtures/first-game.ts";
import type { FightRow, FightRunRow } from "../src/index.ts";
import { FightLog, makeBot, newStats, pairFights, playCensusRuns, playMeasuredRun, seedsOf } from "../src/index.ts";
import type { Game } from "@yard/core";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { bothBlock } from "./plants/both-block.ts";

const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);

const log = new FightLog(noir), stats = newStats(), bot = makeBot(noir, { bot: "greedy" });
const rows: FightRunRow[] = seedsOf("dev", 3).map((seed) => {
  log.begin();
  return log.finish(playMeasuredRun(noir, seed, bot, stats, { difficulty: "regular", cap: 20_000, tier0: "off", onStep: (s) => log.onStep(s) }));
});
const fights = rows.flatMap((r) => r.fights);

// The promise: a fight told to a lead is the fight that was played, and what it cost is all accounted for.
it("books every fight the harness books, with its deaths, health and turns, and says where all of the health went", () => {
  expect(fights).toHaveLength(sum(Object.values(stats.encounters).map((e) => e.played)));
  for (const [id, e] of Object.entries(stats.encounters)) {
    const mine = fights.filter((f) => f.case === id);
    expect([mine.length, mine.filter((f) => f.result === "lost").length, sum(mine.map((f) => Math.max(0, f.hpStart - f.hpEnd))), sum(mine.map((f) => Math.max(1, f.turns)))], id).toEqual([e.played, e.deaths, e.hpLost, e.turns]);
  }
  for (const f of fights) expect(sum(Object.values(f.dmg)) - f.healed, f.case).toBe(f.hpStart - f.hpEnd);
  expect(sum(fights.map((f) => sum(Object.values(f.dmg))))).toBeGreaterThan(0);
});

// The promise of a comparison: like is set beside like, seed by seed, and nothing else.
it("pairs two arms by seed and gives the second less the first, only of fights both had", () => {
  const like = fights[0]!;
  const fight = (key: string, lost: number, turns: number, died = false): FightRow => ({ ...like, case: key, act: 1, hpStart: 70, hpEnd: died ? 0 : 70 - lost, result: died ? "lost" : "won", turns, dmg: { x: died ? 70 : lost }, healed: 0 });
  const run = (seed: number, ...its: FightRow[]): FightRunRow => ({ ...rows[0]!, seed, result: its.some((f) => f.result === "lost") ? "lost" : "won", fights: its });
  const a = [run(1, fight("sal", 10, 7)), run(2, fight("sal", 20, 9), fight("peacoat", 5, 5)), run(3, fight("peacoat", 8, 6))];
  const p = pairFights(a, [run(1, fight("sal", 12, 6)), run(2, fight("sal", 22, 8)), run(3, fight("peacoat", 8, 6, true))]);
  // Seed 2's Peacoat was played by the first arm alone; seed 3's killed the second.
  const of = (key: string) => p.cases.find((c) => c.key === key)!;
  expect(of("sal")).toMatchObject({ hpLost: { mean: 2, n: 2 }, turns: { mean: -1, n: 2 } });
  expect(of("peacoat")).toMatchObject({ hpLost: { mean: 62, n: 1 }, died: { mean: 1 } });
  expect(p.won.mean).toBeCloseTo(-1 / 3, 10);
  // 2026-12-03: one pair was told with an interval, as if it were sure.
  expect(of("peacoat").hpLost.lo).toBeNaN();
  expect(() => pairFights([run(1)], [run(2)])).toThrow(/seeds 1 and 2/);
});

// 2026-12-11: the damage census counted a fight that was cut off as one that ended.
it("leaves a fight that was cut off out of the damage census, as out of the fight log", () => {
  const [run] = playCensusRuns(bothBlock(scaffold as unknown as Game), { bot: "greedy" }, [1001], "regular");
  expect(run).toMatchObject({ fightRun: { result: "stalled", fights: [] }, fights: [] });
});
