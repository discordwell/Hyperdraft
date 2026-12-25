// The search for the best deck: a card that pays only at three copies is found, and where two decks cannot be told
// apart it says so.

import { expect, it } from "vitest";
import { PLANT_FIGHTS, plantGame } from "@yard/content-plant";
import { Lab, Pool, byNextCopy, copies, searchBuilds, startOf } from "../src/index.ts";
import type { Gauntlet } from "../src/index.ts";

const { game, answers } = plantGame(1);
const start = startOf(game, "regular").build;

// Bug 2026-12-07: a card that pays at three copies was missed 13 times of 13.
it("takes a card three times that pays at three copies, before one worth more at one", () => {
  expect(copies(byNextCopy(start, { plain: [4.5, 4.5, -9], trio: [1, 3, 11] }, 3, 3), "trio")).toBe(3);
});

// Promise: where the search cannot tell two decks apart it says so (2026-12-07, DESIGN 4.2 item 6).
it("says that it is blind where every deck ends its fights near full health", async () => {
  const g: Gauntlet = { fights: PLANT_FIGHTS.slice(0, 2).map((c) => ({ case: c, difficulty: "regular", hp: 40 })), shuffles: 1, seedBase: 3000, death: 16 };
  const search = (foes: number) =>
    searchBuilds(new Lab(new Pool(0), { module: "@yard/content-plant", export: "plant1" }, g, { bot: { bot: "greedy" }, rules: [] }, foes), {
      start, bounds: [{ adds: 2, removals: 0, upgrades: 0, relics: 0, copies: 2 }], cards: Object.fromEntries(answers.plain.map((c, i) => [c, [i, 1]])), relics: {}, seeds: [], population: 3, generations: 1, children: 3, seed: 7, quick: g, full: g, log: () => {},
    });
  expect((await search(0.2)).blind).toBe(true);
  const told = await search(1);
  expect(told.blind).toBe(false);
  // And no deck it tells is one a run cannot come to: here two cards more at most, none made better, no relic.
  for (const { build } of told.builds) expect([build.deck.length <= start.deck.length + 2, build.deck.some(([, better]) => better), build.relics]).toEqual([true, false, []]);
}, 60_000);
