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

  it("counts what each card did", async () => {
    const outs = await labJob(job());
    const uses = outs[0]!.uses;
    const drawn = Object.values(uses).reduce((n, u) => n + u.drawn, 0);
    expect(drawn).toBeGreaterThanOrEqual(5 * outs[0]!.turns);
    expect(outs[0]!.dealt.reduce((a, b) => a + b, 0)).toBeGreaterThan(0);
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

  it("stress makes every enemy bigger", () => {
    const hard = shaped(game, { masks: [], stress: 1.5 });
    for (const [id, e] of Object.entries(game.content.enemies)) expect((hard.content.enemies as Record<string, { hp: number }>)[id]!.hp).toBe(Math.ceil(e.hp * 1.5));
  });

  it("harder hits scale what enemies do to the player and nothing a card does", () => {
    const hard = shaped(game, { masks: [], stress: 1, hits: 2 });
    const hitsOf = (g: typeof game): number[] => Object.values(g.content.enemies).flatMap((e) => e.pattern.actions.flatMap((a) => a.effect.flatMap((op) => (op.op === "attack" && typeof op.amount === "number" ? [op.amount] : []))));
    expect(hitsOf(hard)).toEqual(hitsOf(game).map((n) => n * 2));
    expect(hitsOf(game).length).toBeGreaterThan(3);
    expect(hard.content.cards).toEqual(game.content.cards);
    for (const [id, e] of Object.entries(game.content.enemies)) expect((hard.content.enemies as Record<string, { hp: number }>)[id]!.hp).toBe(e.hp);
    expect(shaped(game, { masks: [], stress: 1 })).toBe(game);
  });

  it("refuses a mask on a card the game does not have", () => {
    expect(() => shaped(game, { masks: [{ card: "no_such_card", mode: "noPlay" }], stress: 1 })).toThrow(/does not have/);
  });
});

describe("paired statistics", () => {
  it("a constant difference has no spread", () => {
    const e = paired([3, 5, 9, 4], [1, 3, 7, 2]);
    expect(e.mean).toBe(2);
    expect(e.lo).toBe(2);
    expect(sign(e)).toBe(1);
  });

  it("an interval that holds zero has no sign", () => {
    expect(sign(estimate([1, -1, 2, -2, 0.5]))).toBe(0);
  });

  it("an interaction is what two changes add beyond their sum", () => {
    const e = interaction([10, 12, 11], [4, 5, 4], [3, 4, 4], [1, 1, 1]);
    expect(e.mean).toBeCloseTo((4 + 4 + 4) / 3);
  });
});

describe("tags and kinds are read from data", () => {
  it("tags a face by its operations", () => {
    const [source, user] = answers.pair;
    expect(cardTags(game, user, false).some((t) => t.endsWith("*n"))).toBe(true);
    expect(cardTags(game, answers.spend, false).some((t) => t.startsWith("spent> "))).toBe(true);
    expect(cardTags(game, source, false).length).toBeGreaterThan(0);
  });

  it("the kind of a run action holds no content id", () => {
    let state = newRun(game, { seed: seed(3), difficulty: "regular" });
    const ids = new Set([...Object.keys(game.content.cards), ...Object.keys(game.content.cases), ...Object.keys(game.content.leads)]);
    const obs = observe(game, state);
    for (const l of obs.legal) {
      const k = kindOf(game, state, l.action);
      for (const part of k.kind.split(":")) expect(ids.has(part), k.kind).toBe(false);
    }
    void state;
  });
});

describe("what a run can reach", () => {
  it("is anything inside one of the bounds, not inside their envelope", () => {
    const many = { adds: 4, removals: 0, upgrades: 0, relics: 0, copies: 2 };
    const sharp = { adds: 1, removals: 0, upgrades: 2, relics: 0, copies: 2 };
    const wide = add(add(start, answers.upgrade, 2), answers.spend, 2);
    const keen = setUpgraded(add(start, answers.upgrade, 1), answers.upgrade, true);
    const both = setUpgraded(wide, answers.upgrade, true);
    expect(within(start, wide, [many, sharp])).toBe(true);
    expect(within(start, keen, [many, sharp])).toBe(true);
    expect(within(start, both, [many, sharp])).toBe(false);
    expect(within(start, both, envelope([many, sharp]))).toBe(true);
    expect(envelope([many, sharp])).toEqual({ adds: 4, removals: 0, upgrades: 2, relics: 0, copies: 2 });
  });
});

describe("builds and the search", () => {
  it("edits builds", () => {
    const b = add(start, answers.upgrade, 2);
    expect(distance(start, b)).toEqual({ adds: 2, removals: 0 });
    expect(removeOne(b, answers.upgrade).deck).toHaveLength(start.deck.length + 1);
    expect(setUpgraded(b, answers.upgrade, true).deck.filter(([, u]) => u)).toHaveLength(2);
    expect(flipOne(b, answers.upgrade, true).deck.filter(([, u]) => u)).toHaveLength(1);
    expect(allPairs(["a", "b", "c"])).toHaveLength(3);
  });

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
