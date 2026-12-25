// The whole lab on one small planted game: what was hidden in it is found, and nothing is called good that is not.

import { expect, it } from "vitest";
import type { ActionCardDef, CardFace, Game } from "@yard/core";
import { PLANT_FIGHTS, plantGame } from "@yard/content-plant";
import { BUDGETS, COPIES, discover, knownGame } from "../src/index.ts";
import type { Config } from "../src/index.ts";
import { plantVerdict } from "../src/plant.ts";

/** The lab over `game`, its reward cards only those of `pool`. */
function lab(name: string, game: Game, pool: readonly string[], over: Partial<Config> = {}) {
  const cards = Object.fromEntries(Object.entries(game.content.cards).filter(([id, c]) => pool.includes(id) || !(c.rarity in game.content.economy.cardPrice)));
  const ref = { module: `test:${name}`, export: "game" };
  knownGame(ref, { ...game, content: { ...game.content, cards } } as Game);
  return discover({
    game: ref, difficulty: "regular", act: 1, reference: { bot: "greedy" }, second: null, workers: 0, seed: 1, deadlineMinutes: 0,
    budget: { ...BUDGETS.small, fights: 8, confirmFights: 16, secondFights: 16, copies: COPIES, pairsKeep: 4, population: 1, generations: 1, children: 1, quick: 1, modesTop: 1, neighbours: 1, searchCards: 1 },
    bounds: { adds: 2, removals: 0, upgrades: 0, relics: 0, copies: 2 }, fights: PLANT_FIGHTS.map((c) => ({ case: c, difficulty: "regular", hp: 40 })), ...over,
  });
}

// Promise: what the lab says of a game's cards is so (2026-12-06, DESIGN 4.2). The full proof is `pnpm discover:plant`, by hand.
it("finds the pair, the card to spend and the upgrade that were hidden, and calls no decoy good", async () => {
  const { game, answers } = plantGame(5);
  // The cards with something to find or to be misled by, and two plain ones beside them.
  const report = await lab("plant", game, [...answers.pair, answers.spend, answers.upgrade, ...Object.values(answers.decoys), ...answers.plain.slice(0, 2)]);
  expect(plantVerdict(report, answers)).toMatchObject({ missed: [], decoysFlagged: [] });
}, 120_000);

// Bug 2026-12-07 (DESIGN 4.2 item 3): what was only a habit of the player that read a card was told as so of the card.
it("does not hold to what a second player finds to be only a habit of the first", async () => {
  const { game, answers } = plantGame(2);
  // A strong hit with a weak use when spent, which the first player never plays: to it the weak use is the best there is.
  const habit = answers.decoys.quiet;
  const face: CardFace = { cost: 1, keywords: [], effect: [{ op: "damage", amount: 14, times: 1, target: { sel: "chosen" } }], spent: [{ op: "block", amount: 4 }] };
  const card: ActionCardDef = { ...(game.content.cards[habit as never] as ActionCardDef), type: "attack", base: face, upgraded: face };
  const report = await lab("habit", { ...game, content: { ...game.content, cards: { ...game.content.cards, [habit]: card } } }, [habit, answers.spend, ...answers.plain.slice(0, 2)], {
    pilot: { bot: { bot: "greedy" }, rules: [{ card: habit, mode: "noPlay" }] }, second: { bot: { bot: "greedy" }, rules: [] },
  });
  const spend = (id: string) => report.findings.find((f) => f.kind === "spend" && f.subject[0] === id);
  expect(spend(habit)).toMatchObject({ holds: false, failed: "second pilot" });
  expect(spend(answers.spend)).toMatchObject({ holds: true });
}, 120_000);
