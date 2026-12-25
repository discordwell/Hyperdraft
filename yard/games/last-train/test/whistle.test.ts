// What the lever costs, as she can pull it or not with the energy she has.

import { expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { legalAction } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { FittingKey } from "../content/keys.ts";
import { act, edit } from "./helpers/train-fixture.ts";
import { between, inFight } from "./helpers/road-stops.ts";

/** With a card of the hand coupled, for a lever to pull. */
const loaded = (s: GameState): GameState =>
  edit(s, (es, t) => {
    const uid = es.enc.piles.hand.shift()!.uid;
    t.cars = { "1": uid };
    t.order = [uid];
    es.enc.piles.exhausted.push(uid);
  }, game);
const fight = (riders: readonly string[], fittings: readonly FittingKey[] = []): GameState => loaded(inFight(between({ fittings, hp: 80, train: { riders } as never }), "a1_gate"));
const LEVERS = { highball: "endTurn::hb", wide: "endTurn::wo" } as const;
/** The least energy the lever is pulled with. */
const cost = (s: GameState, lever: keyof typeof LEVERS): number => [0, 1, 2, 3, 4].findIndex((n) => legalAction(game, edit(s, (es) => void (es.enc.player.energy = n), game), LEVERS[lever]) !== null);
const pulled = (s: GameState, lever: keyof typeof LEVERS): GameState => loaded(act(edit(s, (es) => void (es.enc.player.energy = 9), game), LEVERS[lever], game).state);

// A player, 24 December: with the Lamplighter aboard every Highball of the fight was free, not the first alone.
it("the Lamplighter's free Highball is the first of the fight, and Wide open does not take it", () => {
  const s = fight(["lamplighter"]);
  const wide = pulled(s, "wide");
  const plain = cost(fight([]), "highball");
  expect([s, wide, pulled(wide, "highball"), pulled(pulled(wide, "highball"), "highball")].map((x) => cost(x, "highball"))).toEqual([0, 0, plain, plain]);
});

// 22 December: at a Highball's price with Bigger Whistle, Wide open ended the Company Town on turn 2.
it("Wide open costs the same with Bigger Whistle, which makes a Highball free", () => {
  const whistle = fight([], ["bigger_whistle"]);
  expect([cost(whistle, "highball"), cost(whistle, "wide")]).toEqual([0, cost(fight([]), "wide")]);
});
