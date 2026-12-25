// The slow tier (`pnpm game:soak`). bible/rules.json names promise 18 by this file and its title.

import { expect, it } from "vitest";
import { legalAction, observe } from "../../../packages/core/src/index.ts";
import type { Policy } from "../../../packages/sim/src/index.ts";
import { encounterState, greedyPolicy, makeBot, playEncounter, publicModel, rand, seedsOf } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { EXAMPLE, FIGHT_KEYS, card, fight } from "../content/keys.ts";

const SEEDS = seedsOf("dev", 40);
/** The starter and the owner's three (LN216). */
const DECK = EXAMPLE.deck.map((k) => ({ card: card(k), upgraded: false, tier: 0 }));

/** The searching player as a policy; a card's choice by the first way offered. At the thousand steps a turn of the measuring tools this took over half an hour, past its own limit; at forty he wins 18 fights of 42 where he won 22. */
function searcher(): Policy {
  const bot = makeBot(game, { bot: "t2", t2: { maxSteps: 40 } });
  bot.reset();
  return (_r, legal, state, g) => {
    if (state.screen.screen !== "encounter" || state.screen.enc.pending !== null) return legal[0]!;
    const key = bot.decide(observe(g, state), publicModel(g, state)).key;
    const l = legalAction(g, state, key);
    if (l === null) throw new Error(`t2 chose ${key}, which is not legal`);
    return l;
  };
}

/** The fights a player leaves at the cap, each played on each seed at full health. */
const capped = (seeds: readonly number[], policy: () => Policy): string[] =>
  FIGHT_KEYS.flatMap((f) =>
    seeds
      .filter((sd) => playEncounter(game, encounterState(game, { caseId: fight(f), difficulty: "regular", soured: false, deck: DECK, relics: [], flags: [], hp: game.content.economy.maxHp }, sd), rand(sd), { cap: 3000, deep: false, policy: policy() }).outcome === "capped")
      .map((sd) => `${f} on ${sd}`),
  );

// A promise, 18.
it("promise 18: no fight is left at the cap: by the greedy player on 40 dev seeds, by the searching player on 20", () => {
  expect(capped(SEEDS, () => greedyPolicy)).toEqual([]);
  expect(capped(SEEDS.slice(0, 20), searcher)).toEqual([]);
}, 1_200_000);
