// What a card is worth over whole runs, as told.

import { describe, expect, it } from "vitest";
import type { ActionCardDef, Game } from "@yard/core";
import { newRun, seed } from "@yard/core";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { CENSUS_DEAD, Pool, censusDeck, knownGame, packArms, pairBy, playArms, scoreOf, unpackArms } from "../src/index.ts";

const [LOOK, HEAVY] = ["scaffold_look", "scaffold_heavy"] as const;

describe("whole runs with a card added", () => {
  // Promise: what a card is worth, as told: one nobody can play is worth nothing, a far heavier hit more (2026-12-11).
  it("say a card nobody can play is worth nothing, and a far heavier hit something", async () => {
    const card = (id: string, cost: number, effect: ActionCardDef["base"]["effect"]) => ((d) => ({ [id]: { ...d, base: { ...d.base, cost, effect }, upgraded: { ...d.upgraded, cost, effect } } }))(scaffold.content.cards[id as never] as ActionCardDef);
    const enemies = Object.fromEntries(Object.entries(scaffold.content.enemies).map(([id, e]) => [id, { ...e, hp: e.hp * 2.5 }]));
    const cards = { ...scaffold.content.cards, ...card(LOOK, 9, []), ...card(HEAVY, 1, [{ op: "damage", amount: 40, times: 1, target: { sel: "chosen" } }]) };
    const ref = { module: "test:census", export: "game" };
    knownGame(ref, { ...scaffold, content: { ...scaffold.content, cards, enemies } } as Game);
    const arms = await playArms({ pool: new Pool(0), ref, difficulty: "hard", runs: 8, seedPool: "dev", from: 0, per: 8, engine: [] }, [CENSUS_DEAD, LOOK, HEAVY].map((c) => ({ arm: { id: c, player: "p", added: [c], draft: "none" }, bot: { bot: "t2" } })));
    const [dead, look, heavy] = arms as [(typeof arms)[number], (typeof arms)[number], (typeof arms)[number]];
    expect(look.runs).toEqual(dead.runs);
    expect(pairBy(heavy, dead, scoreOf).lo).toBeGreaterThan(0);
    // As a result file keeps them.
    expect(unpackArms(JSON.parse(JSON.stringify(packArms(arms))))).toEqual(arms);
  }, 60_000);

  // Bug 2026-12-11: a game whose starter starts a tier up was measured with its starter a tier down.
  it("deal the starter and the card at the starter's tier", () => {
    const raised: Game = { ...scaffold, content: { ...scaffold.content, tuning: { ...scaffold.content.tuning, starterTier: 1 } } };
    const deck = Object.values(newRun(raised, { seed: seed(1), difficulty: "hard", deck: censusDeck(raised, "hard", [HEAVY]) }).run.deck).filter((c) => c.card !== raised.content.hardJunk);
    expect(deck.map((c) => c.tier)).toEqual(Array.from({ length: raised.content.starterDeck.length + 1 }, () => 1));
  });
});
