// The whole lab on one small planted game: what was hidden in it is found, and nothing is called good that is not.

import { expect, it } from "vitest";
import type { Game } from "@yard/core";
import { PLANT_FIGHTS, plantGame } from "@yard/content-plant";
import { BUDGETS, COPIES, discover, knownGame } from "../src/index.ts";
import type { Budget } from "../src/index.ts";
import { plantVerdict } from "../src/plant.ts";

// Promise: what the lab says of a game's cards is so (2026-12-06, DESIGN 4.2). The full proof is `pnpm discover:plant`, by hand.
it("finds the pair, the card to spend and the upgrade that were hidden, and calls no decoy good", async () => {
  const { game, answers } = plantGame(5);
  // The cards with something to find or to be misled by, and two plain ones beside them.
  const pool = new Set([...answers.pair, answers.spend, answers.upgrade, ...Object.values(answers.decoys), ...answers.plain.slice(0, 2)]);
  const cards = Object.fromEntries(Object.entries(game.content.cards).filter(([id, c]) => pool.has(id) || !(c.rarity in game.content.economy.cardPrice)));
  const ref = { module: "test:plant", export: "game" };
  knownGame(ref, { ...game, content: { ...game.content, cards } } as Game);
  const budget: Budget = { ...BUDGETS.small, fights: 8, confirmFights: 16, copies: COPIES, pairsKeep: 4, population: 1, generations: 1, children: 1, quick: 1, modesTop: 1, neighbours: 1, searchCards: 1 };
  const report = await discover({
    game: ref, difficulty: "regular", act: 1, reference: { bot: "greedy" }, second: null, workers: 0, budget, seed: 1, deadlineMinutes: 0,
    bounds: { adds: 2, removals: 0, upgrades: 0, relics: 0, copies: 2 }, fights: PLANT_FIGHTS.map((c) => ({ case: c, difficulty: "regular", hp: 40 })),
  });
  expect(plantVerdict(report, answers)).toMatchObject({ missed: [], decoysFlagged: [] });
}, 120_000);
