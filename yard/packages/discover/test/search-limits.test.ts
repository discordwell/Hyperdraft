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

});

describe("a search that does not stop at the ceiling", () => {
  const scored = (name: string, mean: number, kept: number, dealt: number, turns: number): Scored => ({ build: { deck: [[name, false]], relics: [] }, est: estimate([mean - 1, mean + 1, mean]), values: [], dealt, turns, kept, wins: 1 });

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
