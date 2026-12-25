// The seed pools are disjoint, and overrides change the game they name (moved from the ladder's file, whose runs are the
// slow tier: ladder.soak.test.ts).

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import type { BotKind, Task, TaskResult } from "../src/index.ts";
import { NOIR, NO_OVERRIDES, SEED_POOLS, applyOverrides, describeSpec, loadGame, parseFlags, parseOverride, runTaskWith, seedsOf } from "../src/index.ts";
import type { Game, NamedTuning } from "@yard/core";
import { applyOverrides as coreApplyOverrides, withNamedTuning } from "@yard/core";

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

  // The first game has one tuning since 2026-12-08 (BRIEF 5.19), so the named-tuning flags are held on a test game: noir's
  // content with a test tuning beside it.
  const STEP: NamedTuning = { name: "step", title: "Step", about: "A test tuning.", sets: { "cards.jab.base.effect.0.amount": 7 } };
  const tuned: Game = { ...noir, tunings: { base: noir.content, list: [{ name: "base", title: "Base", about: "As written.", sets: {} }, STEP] } };

  // Stays: BRIEF 5.11, a game is played under a named tuning.
  it("--tuning NAME plays a named tuning (BRIEF 5.11), under any path override; --tuning path=value stays an override", () => {
    const c = parseFlags(["--tuning", "step", "--tuning", "draw=6", "--hard"]);
    expect(c.overrides.named).toBe("step");
    expect(c.overrides.tuning).toEqual([parseOverride("draw=6")]);
    expect(describeSpec(c)).toContain("tuning=step tuning.draw=6");
    const stepped = withNamedTuning(tuned, "step");
    const g = applyOverrides(tuned, c.overrides);
    expect(g.tuningName).toBe("step");
    expect(g.content.tuning.draw).toBe(6);
    expect(g.content.cards).toBe(stepped.content.cards);
    expect(applyOverrides(tuned, { named: "step", tuning: [], content: [] })).toBe(stepped);
    expect(() => applyOverrides(tuned, { named: "tight", tuning: [], content: [] })).toThrow(/no tuning "tight"/);
    const { tunings: _, ...untuned } = tuned;
    expect(() => applyOverrides(untuned, { named: "step", tuning: [], content: [] })).toThrow(/no named tunings/);
  });

  it("--variant NAME is --tuning NAME (BUILD.md V1), and the override helpers are core's", () => {
    expect(parseFlags(["--variant", "step"]).overrides).toEqual(parseFlags(["--tuning", "step"]).overrides);
    expect(applyOverrides).toBe(coreApplyOverrides);
  });

  it("a worker loads the game, and refuses a tuning the game does not have", async () => {
    expect(await loadGame(NOIR)).toBe(noir);
    await expect(loadGame({ ...NOIR, tuning: "extra-loose" })).rejects.toThrow(/no tuning "extra-loose"/);
  });

  // Stays: what is asked for reaches the runs, 3 December 2026.
  it("an override reaches the runs: no draws, no plays", () => {
    const base = runTaskWith(noir, task("greedy", seedsOf("dev", 1)));
    const none = runTaskWith(noir, { ...task("greedy", seedsOf("dev", 1)), overrides: { tuning: [parseOverride("draw=0")], content: [] } });
    const played = (r: TaskResult) => Object.values(r.stats.cards).reduce((n, c) => n + c.played, 0);
    expect(played(base)).toBeGreaterThan(0);
    expect(played(none)).toBe(0);
  });
});
