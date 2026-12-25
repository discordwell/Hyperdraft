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

});
