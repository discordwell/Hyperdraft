// The build search past two of its limits (DESIGN.md 4.2):
//   item 2  it adds a card by the worth of its next copies, so a card that pays only at three copies is added toward
//           three (the probe game's three-copy card was worth +4 HP a fight at two copies and +15 at three);
//   item 6  it does not stop at the ceiling: when its best build keeps nearly all the HP it entered its fights with, HP
//           left cannot rank anything above it, so the search says it is blind and ranks by damage a turn and turns
//           to win (noir's best Act 1 build ended an act at 69 of 70 HP).

import { describe, expect, it } from "vitest";
import type { CardDef } from "@yard/core";
import { PLANT_FIGHTS, plantGame } from "@yard/content-plant";
import { CEILING, Lab, Pool, atCeiling, byNextCopy, copies, copyCurves, estimate, nextCopy, rankBuilds, searchBuilds, startOf } from "../src/index.ts";
import type { Gauntlet, Pilot, Scored } from "../src/index.ts";

const { game } = plantGame(1);
const REF = { module: "@yard/content-plant", export: "plant1" };
const PILOT: Pilot = { bot: { bot: "greedy" }, rules: [] };
const start = startOf(game, "regular").build;

describe("the worth of a card's next copies", () => {
  const trio = [1, 3, 11];
  const plain = [5, 4, 2];

  it("looks ahead over the copies read: a card worth little at one copy and much at three is worth adding", () => {
    expect(nextCopy(trio, 0)).toBeCloseTo(5);
    expect(nextCopy(trio, 1)).toBeCloseTo(7);
    expect(nextCopy(trio, 2)).toBe(11);
    expect(nextCopy(plain, 0)).toBe(5);
    expect(nextCopy(plain, 2)).toBe(2);
  });

  it("past the copies read, takes the smaller of the last copy's worth and the mean copy", () => {
    expect(nextCopy(trio, 3)).toBeCloseTo(5);
    expect(nextCopy(plain, 5)).toBe(2);
  });

  // Bug 2026-12-07: a card that pays at three copies was missed 13 times of 13.
  it("builds by it: the card that pays at three copies goes in three times", () => {
    const b = byNextCopy(start, { trio: trio, plain: plain }, 6, 3);
    expect(copies(b, "trio")).toBe(3);
    expect(copies(b, "plain")).toBe(3);
    // Read at two copies only, the trio is +4 and the plain card +9: ranked by that, as the old search did, the trio
    // came last and never reached three. Read by copy, a build with room for only three cards takes the trio.
    const room = byNextCopy(start, { plain: [4.5, 4.5, -9], trio: trio }, 3, 3);
    expect(copies(room, "trio")).toBe(3);
  });

  it("reads each card at one, two and three copies on the same fights", async () => {
    const pool = new Pool(0);
    try {
      const g: Gauntlet = { fights: PLANT_FIGHTS.slice(0, 2).map((c) => ({ case: c, difficulty: "regular", hp: 40 })), shuffles: 1, seedBase: 5000, death: 16 };
      const lab = new Lab(pool, REF, g, PILOT);
      const card = Object.values(game.content.cards as Record<string, CardDef>).find((c) => c.type !== "junk" && c.rarity !== "starter")!.id;
      const [row] = await copyCurves(lab, start, [card], 3);
      expect(row!.at).toHaveLength(3);
      expect(row!.marginal).toHaveLength(3);
      // The first copy's worth is one copy against none; each copy after it is its count against one fewer.
      expect(row!.marginal[0]).toEqual(row!.at[0]);
      expect(row!.at[2]!.mean).toBeCloseTo(row!.marginal[0]!.mean + row!.marginal[1]!.mean + row!.marginal[2]!.mean, 6);
    } finally {
      await pool.close();
    }
  });
});

describe("a search that does not stop at the ceiling", () => {
  const scored = (name: string, mean: number, kept: number, dealt: number, turns: number): Scored => ({ build: { deck: [[name, false]], relics: [] }, est: estimate([mean - 1, mean + 1, mean]), values: [], dealt, turns, kept, wins: 1 });

  it("ranks by HP left while HP left can tell the builds apart", () => {
    const xs = [scored("a", 30, 0.6, 9, 8), scored("b", 34, 0.7, 7, 9)];
    expect(atCeiling(xs)).toBe(false);
    expect(rankBuilds(xs, false).map((s) => s.build.deck[0]![0])).toEqual(["b", "a"]);
  });

  it("at the ceiling, ranks the builds there by damage a turn, then turns to win, the rest after them by HP left", () => {
    const xs = [scored("slow", 52, 0.96, 8, 15), scored("fast", 50, 0.92, 14, 9), scored("faster", 49, 0.91, 14.02, 8), scored("below", 40, 0.8, 20, 6)];
    expect(atCeiling(xs)).toBe(true);
    expect(rankBuilds(xs, true).map((s) => s.build.deck[0]![0])).toEqual(["faster", "fast", "slow", "below"]);
  });

  // Promise: where the search cannot tell two decks apart it says so (2026-12-07, DESIGN 4.2 item 6).
  it("a build that ends its fights near full health makes the search blind, and it ranks by damage a turn", async () => {
    const pool = new Pool(0);
    try {
      // Enemies at a fifth of their HP: every build of the plant game ends these fights near full health.
      const g: Gauntlet = { fights: PLANT_FIGHTS.slice(0, 2).map((c) => ({ case: c, difficulty: "regular", hp: 40 })), shuffles: 2, seedBase: 3000, death: 16 };
      const lab = new Lab(pool, REF, g, PILOT, 0.2);
      const cards = Object.fromEntries(Object.values(game.content.cards as Record<string, CardDef>).filter((c) => c.type !== "junk" && c.rarity !== "starter").map((c, i) => [c.id, [i % 5, 1]]));
      const logged: string[] = [];
      const found = await searchBuilds(lab, { start, bounds: [{ adds: 3, removals: 1, upgrades: 1, relics: 0, copies: 3 }], cards, relics: {}, seeds: [], population: 3, generations: 2, children: 4, seed: 7, quick: { ...g, shuffles: 1 }, full: g, log: (l) => logged.push(l) });
      expect(found.builds[0]!.kept).toBeGreaterThanOrEqual(CEILING);
      expect(found.blind).toBe(true);
      expect(logged.some((l) => l.includes("blind"))).toBe(true);
      const top = found.builds.filter((s) => s.kept >= CEILING);
      expect(top.length).toBeGreaterThan(1);
      for (let i = 1; i < top.length; i++) expect(top[i - 1]!.dealt + 0.05).toBeGreaterThanOrEqual(top[i]!.dealt);
      // Not the order HP left would give: at the ceiling HP left no longer decides.
      expect(top.every((s) => Number.isFinite(s.turns) && s.turns > 0)).toBe(true);
    } finally {
      await pool.close();
    }
  }, 60_000);
});
