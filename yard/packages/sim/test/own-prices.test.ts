// A game whose module prices what joins a deck (core Mechanic.prices): the players take by those prices and by nothing
// else, unless a table was asked for.

import { expect, it } from "vitest";
import type { Game, Prices } from "@yard/core";
import { cardId, newRun, observe, seed } from "@yard/core";
import { RUN_POLICY, botOptions, scoreRunActions } from "../src/index.ts";
import { fixture } from "./contract/fixture.ts";

const HEAVY = cardId("scaffold_heavy");
const LOOK = cardId("scaffold_look");
const BRACE = cardId("scaffold_brace");
const WORTH: Readonly<Record<string, number>> = { [HEAVY]: -2, [LOOK]: 3, [BRACE]: -1 };

function pricing(prices?: Prices): Game {
  const { mechanics } = fixture.rules;
  return {
    ...fixture,
    content: { ...fixture.content, firstChoice: { at: "start", cards: [HEAVY, LOOK, BRACE] } },
    rules: { ...fixture.rules, mechanics: { ...mechanics, defining: { ...mechanics.defining, ...(prices === undefined ? {} : { prices: () => prices }) } } },
  };
}
const own = pricing({ card: (card) => WORTH[card] ?? 0, relic: () => 0, gold: 0.1 });
const scores = (game: Game, policy = RUN_POLICY) =>
  Object.fromEntries(scoreRunActions(game, observe(game, newRun(game, { seed: seed(5), difficulty: "regular" })), policy).map((s) => [s.legal.key, s.score]));

it("scores each card offered by its price, and passing at nothing", () => {
  expect(scores(own)).toMatchObject({ [`takeCard:${HEAVY}`]: -2, [`takeCard:${LOOK}`]: 3, [`takeCard:${BRACE}`]: -1, skipCard: 0 });
});

it("leaves a game with no prices, and a player given a table of its own, as they were", () => {
  const before = scores(pricing());
  expect(before[`takeCard:${LOOK}`]).not.toBe(3);
  expect(scores(own, botOptions({ level: "greedy", run: {} } as never).run)).toEqual(scores(pricing(), botOptions({ level: "greedy", run: {} } as never).run));
});
