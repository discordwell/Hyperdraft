// Swing Coupling: a card may be coupled on a loaded carriage, and the old one comes back to the hand.

import { expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { legalAction } from "../../../packages/core/src/index.ts";
import type { CardKey } from "../content/keys.ts";
import type { Act } from "../mechanics/types.ts";
import { fightWith, gameWith } from "./helpers/own-cards.ts";
import { scene } from "./helpers/scene.ts";
import { act, edit, read, trainIn } from "./helpers/train-fixture.ts";

// A player, 21 December: the old card came back as the turn ended, was thrown away with the hand, and was never used.
it("the old card is in the hand to play this turn", () => {
  const s = scene({ hand: ["headbutt"], cars: ["brace"], fittings: ["swing_coupling"] });
  const laid = s.lay("headbutt", 1);
  expect([laid.hand, laid.energy, laid.play("brace").block > s.block]).toEqual([["brace"], s.energy - 1, true]);
  expect(laid.end().train).toEqual(["headbutt"]);
});

/** The cards of the fight that lie in no place, or in two: on a carriage, in the hand, or in a pile. */
function astray(s: GameState, game: Game): readonly string[] {
  const { hand, discard, unseen, window } = read(s, game).enc.piles;
  const lie = [...Object.values(trainIn(s, game).cars), ...hand.map((h) => h.uid), ...discard, ...unseen, ...window];
  return Object.values(s.run.deck).flatMap((c) => { const n = lie.filter((uid) => uid === c.uid).length; return n === 1 ? [] : [`${c.card} lies in ${n} places`]; });
}
const goes = (from: "discard" | "hand"): Game => gameWith({ headbutt: { coupled: [{ do: "on", hears: "lost", who: "self", then: [{ do: "couple", from, n: "all" }] satisfies readonly Act[] }] } });
const TEN = Array.from({ length: 10 }, (): CardKey => "brace");

// 22 December, two by the random trains: an old card found the hand full and was thrown away; what it coupled as it went
// took the place the new one was laid on, which was then nowhere; and a card laid behind it stood on two carriages.
it.each<readonly [string, Game, readonly CardKey[], number, (s: GameState, hand: readonly number[], game: Game) => GameState]>([
  ["with a hand of ten", gameWith({}), TEN, 1, (s, [a], game) => act(s, `mech:train:lay:${a}@1`, game).state],
  ["and couples what lies in the discard pile as it goes", goes("discard"), ["brace"], 2, (s, [a], game) => act(edit(s, ({ enc: { piles } }) => void piles.discard.push(piles.window.shift()!), game), `mech:train:lay:${a}@1`, game).state],
  ["and couples the hand as it goes, with two laid at once", goes("hand"), ["brace", "brace"], 2, (s, [a, b], game) => act(s, `endTurn:${a}@1,${b}@2`, game).state],
])("each card is in one place once one is laid over another, %s", (_, game, cards, loaded, lays) => {
  const { s, hand, cars } = fightWith(game, { hand: cards, cars: ["headbutt"], fittings: ["swing_coupling"], energy: 9 });
  const after = lays(s, hand, game);
  expect(astray(after, game)).toEqual([]);
  expect(trainIn(after, game).cars["1"]).toBe(hand[0]);
  expect(Object.keys(trainIn(after, game).cars).length).toBeGreaterThanOrEqual(loaded);
  expect(read(after, game).enc.piles.discard).not.toContain(cars[0]);
});

// 22 December, the random trains: a card laid over a carriage that can't be destroyed took its place, and that one was then
// on no carriage and in no pile.
it("no card takes the place of a carriage that can't be destroyed: none can be laid there, and one laid with the card that keeps it is discarded", () => {
  const keeps = gameWith({ dining_car: { coupled: [{ do: "while", what: "safe", who: "all" }] } });
  const fight = (cars: readonly CardKey[], hand: readonly CardKey[]) => fightWith(keeps, { hand, cars, fittings: ["swing_coupling"], energy: 9 });
  for (const [cars, open] of [[["brace", "cowlossus"], [true, false]], [["brace", "sacred_cow"], [false, true]]] as const) {
    const { s, hand } = fight(cars, ["headbutt"]);
    expect([cars, [1, 2].map((on) => legalAction(keeps, s, `mech:train:lay:${hand[0]}@${on}`) !== null)]).toEqual([cars, open]);
  }
  const { s, hand, cars } = fight(["brace", "headbutt"], ["dining_car", "rivet_gun"]);
  const after = act(s, `endTurn:${hand[0]}@1,${hand[1]}@2`, keeps).state;
  expect([astray(after, keeps), trainIn(after, keeps).cars]).toEqual([[], { "1": hand[0], "2": cars[1] }]);
});

// 24 December, a played run: the ones laid after it were free by a card that the first had taken off the train.
it("over the carriage that makes two lays free, the first of an end of the turn is free, and the one after it is paid for", () => {
  const s = scene({ hand: ["headbutt", "brace"], cars: ["axle_grease+"], fittings: ["swing_coupling"], energy: 0, flatcars: 3 });
  const [a, b] = read(s.s, s.game).enc.piles.hand.map((h) => h.uid);
  expect([`${a}@2,${b}@3`, `${a}@1`, `${a}@1,${b}@2`].map((lays) => legalAction(s.game, s.s, `endTurn:${lays}`) !== null)).toEqual([true, true, false]);
});
