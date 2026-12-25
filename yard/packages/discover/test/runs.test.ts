// Whole runs on the planted game: recorded, forced, and read into a gauntlet and bounds.

import { describe, expect, it } from "vitest";
import { makeBot } from "@yard/sim";
import { noir } from "@yard/content-noir";
import { plantGame } from "@yard/content-plant";
import { legalActions, newRun, seed } from "@yard/core";
import { boundsFrom, decoyReadings, estimate, gauntletFrom, kindOf, numbers, plantVerdict, recordRun, shrink, startOf } from "../src/index.ts";
import type { Finding, Force, Report, RunRecord } from "../src/index.ts";

const { game, answers } = plantGame(1);
const spec = { bot: "greedy" as const };
const bot = makeBot(game, spec);
const play = (force: readonly Force[], s = 11): RunRecord => recordRun(game, bot, spec, { difficulty: "regular", act: 1, force, guide: null, uses: true }, s);

describe("a recorded run", () => {
  const plain = play([]);

  // Promise: the same seed and player give the same run (2026-12-06).
  it("is the same run for the same seed", () => {
    expect(play([])).toEqual(plain);
  });

  it("never taking a kind of action takes it nowhere", () => {
    const kind = plain.decisions.find((d) => d.view === "reward" && d.took.length > 0)!.chosen;
    const never = play([{ kind, mode: "never" }]);
    expect(never.decisions.filter((d) => d.chosen === kind && d.kinds.length > 1)).toEqual([]);
    expect(never.fights[never.fights.length - 1]!.build.deck.length).toBe(startOf(game, "regular").build.deck.length);
  });

  it("taking a kind instead of its siblings changes only choices of that type", () => {
    const day = plain.decisions.find((d) => d.kinds.filter((k) => k.split(":")[0] === d.chosen.split(":")[0]).length > 1 && d.chosen.includes(":"));
    expect(day).toBeDefined();
    const type = day!.chosen.split(":")[0]!;
    const other = day!.kinds.find((k) => k !== day!.chosen && k.split(":")[0] === type)!;
    const run = play([{ kind: other, mode: "instead" }]);
    const first = run.decisions.find((d) => d.kinds.includes(other) && d.chosen.split(":")[0] === type)!;
    expect(first.chosen).toBe(other);
    // A choice of another type is left alone until the runs part ways.
    expect(run.decisions[0]!.chosen).toBe(plain.decisions[0]!.chosen);
  });
});

describe("the gauntlet and the bounds come from the reference's runs", () => {
  const runs = [11, 12, 13, 14, 15, 16].map((s) => play([], s));

  it("takes the costliest cases of each tier but the commonest", () => {
    const g = gauntletFrom(runs, "regular", 1);
    const tiers = new Map<string, number>();
    for (const r of runs) for (const f of r.fights) tiers.set(f.tier, (tiers.get(f.tier) ?? 0) + 1);
    const common = [...tiers].sort((a, b) => b[1] - a[1])[0]![0];
    expect(g.length).toBeGreaterThan(0);
    for (const f of g) {
      expect((game.content.cases as Record<string, { tier: string }>)[f.case]!.tier).not.toBe(common);
      expect(f.hp).toBeGreaterThan(0);
    }
    expect(new Set(g.map((f) => (game.content.cases as Record<string, { tier: string }>)[f.case]!.tier)).size).toBe(g.length);
    expect(gauntletFrom(runs, "regular", 2).length).toBeGreaterThanOrEqual(g.length);
  });

  it("bounds a build by what the runs held", () => {
    const b = boundsFrom(game, "regular", runs);
    expect(b.adds).toBeGreaterThan(0);
    expect(b.adds).toBeLessThanOrEqual(12);
    expect(b.copies).toBeGreaterThanOrEqual(2);
  });
});
