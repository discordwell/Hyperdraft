// The lab's parts, on the planted game: the same fights for every build, masks the engine holds, paired statistics,
// tags read from data, and a search that stays inside what a run can reach.

import { describe, expect, it } from "vitest";
import type { CardDef } from "@yard/core";
import { PLANT_FIGHTS, plantGame } from "@yard/content-plant";
import { Lab, Pool, add, allPairs, cardTags, distance, envelope, estimate, flipOne, interaction, kindOf, labJob, paired, removeOne, searchBuilds, setUpgraded, shaped, sign, startOf, within } from "../src/index.ts";
import type { Gauntlet, LabJob, Pilot } from "../src/index.ts";
import { newRun, observe, seed } from "@yard/core";

const { game, answers } = plantGame(1);
const REF = { module: "@yard/content-plant", export: "plant1" };
const PILOT: Pilot = { bot: { bot: "greedy" }, rules: [] };
const G: Gauntlet = { fights: PLANT_FIGHTS.slice(0, 2).map((c) => ({ case: c, difficulty: "regular", hp: 40 })), shuffles: 2, seedBase: 1000, death: 20 };
const start = startOf(game, "regular").build;
const job = (over: Partial<LabJob> = {}): LabJob => ({ game: REF, shape: { masks: [], stress: 1 }, pilot: PILOT, build: start, gauntlet: G, ...over });

describe("the lab", () => {
  // Promise: the same seed and player give the same fights (2026-12-06).
  it("plays the same fights for the same build twice", async () => {
    const a = await labJob(job());
    const b = await labJob(job());
    expect(a).toEqual(b);
    expect(a).toHaveLength(4);
    for (const o of a) expect(o.hpLost).toBe(40 - o.hpLeft);
  });

  // Promise: a card taken out of play for a reading is not played in it (2026-12-06).
  it("a card that cannot be played is never played, and one without its spent text gives nothing when spent", async () => {
    const card = answers.spend;
    const build = add(start, card, 3);
    const printed = await labJob(job({ build }));
    const never = await labJob(job({ build, shape: { masks: [{ card, mode: "noPlay" }], stress: 1 } }));
    expect(never.reduce((n, o) => n + (o.uses[card]?.played ?? 0), 0)).toBe(0);
    expect(printed.reduce((n, o) => n + (o.uses[card]?.drawn ?? 0), 0)).toBeGreaterThan(0);
    const face = (shaped(game, { masks: [{ card, mode: "noSpent" }], stress: 1 }).content.cards as Record<string, CardDef>)[card]!;
    expect(face.type !== "junk" && face.base.spent).toBe(undefined);
    const inert = (shaped(game, { masks: [{ card, mode: "inert" }], stress: 1 }).content.cards as Record<string, CardDef>)[card]!;
    expect(inert.type !== "junk" && inert.base.cost).toBeGreaterThan(game.content.economy.energy);
  });

  it("a pilot's rule is a mask on the game it plans in", async () => {
    const card = answers.spend;
    const build = add(start, card, 3);
    const ruled = await labJob(job({ build, pilot: { ...PILOT, rules: [{ card, mode: "noPlay" }] } }));
    expect(ruled.reduce((n, o) => n + (o.uses[card]?.played ?? 0), 0)).toBe(0);
  });

  it("refuses a mask on a card the game does not have", () => {
    expect(() => shaped(game, { masks: [{ card: "no_such_card", mode: "noPlay" }], stress: 1 })).toThrow(/does not have/);
  });
});

describe("builds and the search", () => {
  it("returns only builds a run could reach, the start deck among them", async () => {
    const pool = new Pool(0);
    const lab = new Lab(pool, REF, G, PILOT);
    const bounds = { adds: 3, removals: 1, upgrades: 1, relics: 0, copies: 2 };
    const cards = Object.fromEntries(Object.values(game.content.cards as Record<string, CardDef>).filter((c) => c.type !== "junk" && c.rarity !== "starter").map((c, i) => [c.id, [i, i / 2]]));
    const { builds: found } = await searchBuilds(lab, { start, bounds: [bounds], cards, relics: {}, seeds: [], population: 3, generations: 2, children: 4, seed: 7, quick: { ...G, shuffles: 1 }, full: G });
    expect(found.length).toBeGreaterThan(1);
    for (const s of found) expect(within(start, s.build, bounds)).toBe(true);
    expect(found.some((s) => distance(start, s.build).adds === 0)).toBe(true);
    // Ranked by HP left, unless the best build is at the ceiling (search.ts rankBuilds).
    if (found[0]!.kept < 0.9) for (let i = 1; i < found.length; i++) expect(found[i - 1]!.est.mean).toBeGreaterThanOrEqual(found[i]!.est.mean);
    await pool.close();
  }, 120_000);
});
