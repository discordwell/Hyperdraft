// The seed pools are disjoint, and overrides change the game they name (moved from the ladder's file, whose runs are the
// slow tier: ladder.soak.test.ts).

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import type { BotKind, Task, TaskResult } from "../src/index.ts";
import { NOIR, NO_OVERRIDES, SEED_POOLS, applyOverrides, parseOverride, runTaskWith, seedsOf } from "../src/index.ts";

const task = (bot: BotKind, seeds: readonly number[]): Task => ({ game: NOIR, spec: { bot }, seeds, difficulty: "regular", overrides: NO_OVERRIDES });

describe("seed pools and overrides", () => {
  it("keeps dev, confirm and frozen disjoint", () => {
    const all = [...SEED_POOLS.dev, ...SEED_POOLS.confirm, ...SEED_POOLS.frozen];
    expect(new Set(all).size).toBe(all.length);
    expect(SEED_POOLS.dev.length).toBeGreaterThanOrEqual(5000);
  });

  it("applies tuning and content overrides and rejects a path that does not exist", () => {
    const forked = applyOverrides(noir, { tuning: [parseOverride("draw=6"), parseOverride("hunch.threshold=3"), parseOverride("floor=null")], content: [parseOverride("economy.startGold=10")] });
    expect(forked.content.tuning.draw).toBe(6);
    expect(forked.content.tuning.hunch.threshold).toBe(3);
    expect(forked.content.tuning.floor).toBeNull();
    expect(forked.content.economy.startGold).toBe(10);
    expect(noir.content.tuning.draw).toBe(5);
    expect(() => applyOverrides(noir, { tuning: [parseOverride("drawz=6")], content: [] })).toThrow(/does not exist/);
  });

  it("an override reaches the runs: no draws, no plays", () => {
    const base = runTaskWith(noir, task("greedy", seedsOf("dev", 1)));
    const none = runTaskWith(noir, { ...task("greedy", seedsOf("dev", 1)), overrides: { tuning: [parseOverride("draw=0")], content: [] } });
    const played = (r: TaskResult) => Object.values(r.stats.cards).reduce((n, c) => n + c.played, 0);
    expect(played(base)).toBeGreaterThan(0);
    expect(played(none)).toBe(0);
  });
});
