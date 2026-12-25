// Swing Coupling ("You may couple a card on a loaded carriage, once a turn on each. The old card comes back to your hand."), on the pack's
// own fights through core's step. Regression (a player's look, 2026-12-21): the old card came back as the turn ended,
// so it was discarded with the rest of the hand and never used. A loaded carriage takes one card a turn.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { legalAction, legalActions, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { CardKey, FittingKey } from "../content/keys.ts";
import { card, fight, fitting } from "../content/keys.ts";
import { forecastWork } from "../mechanics/train/forecast.ts";
import { fightStart, trainOf } from "../players/record.ts";
import { fightWith, gameWith } from "./helpers/own-cards.ts";
import { edit } from "./helpers/train-fixture.ts";

const start = (deck: readonly CardKey[], relics: readonly FittingKey[]): GameState =>
  fightStart(game, { caseId: fight("a2_gang"), deck: deck.map((k) => ({ card: card(k), tier: 0 })), relics: relics.map(fitting), hp: 80, maxHp: 80, flatcars: 4, seed: 3 });
const encOf = (s: GameState) => (s.screen.screen === "encounter" ? s.screen.enc : null)!;
function act(s: GameState, key: string): GameState {
  const l = legalAction(game, s, key);
  const r = l === null ? null : step(game, s, l.action);
  if (r === null || !r.ok) throw new Error(`${key} is refused`);
  return r.state;
}
const handOf = (s: GameState): number[] => encOf(s).piles.hand.map((h) => h.uid as number);
const kindOf = (s: GameState, uid: number): string => s.run.deck[uid as never]!["card"] as string;

describe("a card laid over a loaded carriage", () => {
  const deck: CardKey[] = ["headbutt", "headbutt", "headbutt", "headbutt", "headbutt", "brace", "brace", "brace", "brace", "brace", "brace", "rivet_gun"];
  /** The second turn, with the card laid first coupled on carriage 1. */
  const loaded = (relics: readonly FittingKey[] = ["swing_coupling"]): { readonly s: GameState; readonly old: number } => {
    const s = start(deck, relics);
    const old = handOf(s)[0]!;
    return { s: act(s, `endTurn:${old}@1`), old };
  };

  it("couples at once for its cost, and the old card is in the hand to play this turn", () => {
    const { s, old } = loaded();
    const next = handOf(s)[0]!;
    const energy = encOf(s).player.energy;
    const after = act(s, `mech:train:lay:${next}@1`);
    expect(trainOf(after)!.cars).toEqual({ "1": next });
    expect(handOf(after)).toContain(old);
    expect(handOf(after)).not.toContain(next);
    expect(encOf(after).player.energy).toBe(energy - 1);
    const play = legalActions(game, after).find((l) => l.action.t === "play" && (l.action.card as number) === old);
    expect(play, `${kindOf(after, old)} can be played`).toBeDefined();
  });

  // Regression: the old card came back before the new one had left the hand, so with ten cards held it found the hand full
  // and went to the discard pile.
  it("the old card comes back to a hand of ten, which the new card has just left", () => {
    const { s: before, old } = loaded();
    const s = structuredClone(before);
    const { hand, window, unseen, discard } = encOf(s).piles;
    while (hand.length < 10) hand.push({ uid: (window.shift() ?? unseen.shift() ?? discard.shift())!, paired: false });
    const after = act(s, `mech:train:lay:${handOf(s)[0]!}@1`);
    expect(handOf(after)).toContain(old);
    expect(handOf(after)).toHaveLength(10);
  });
});

describe("a card laid over a loaded carriage, in company", () => {
  const own = gameWith({ headbutt: { coupled: [{ do: "on", hears: "lost", who: "self", then: [{ do: "couple", from: "discard", n: 1 }] }] }, dining_car: { coupled: [{ do: "while", what: "safe", who: "all" }] } });
  const layOver = (s: GameState, uid: number, on: number) => step(own, s, { t: "mech", id: "train", payload: `lay:${uid}@${on}` });

  it("finds no place where the old card can't be destroyed by the time it couples, and goes to the discard pile", () => {
    const { s, hand, cars } = fightWith(own, { hand: ["dining_car", "brace"], cars: ["brace", "brace"], fittings: ["swing_coupling"], energy: 3 });
    const { after } = forecastWork(own, s, `${hand[0]!}@1,${hand[1]!}@2`)!;
    expect(trainOf(after)!.cars).toEqual({ "1": hand[0], "2": cars[1] });
    expect(encOf(after).piles.discard).toEqual([hand[1]]);
  });

  // Regression (random trains, 2026-12-22): what the old card coupled as it went took the place the new one was laid on, and
  // was then on no carriage and in no pile.
  it("keeps its place from what the old card couples as it goes", () => {
    const { s: dealt, hand, cars } = fightWith(own, { hand: ["brace", "brace"], cars: ["headbutt"], fittings: ["swing_coupling"], energy: 3 });
    const s = edit(dealt, (es) => void (es.enc.piles.discard = [es.enc.piles.hand.pop()!.uid]), own);
    const r = layOver(s, hand[0]!, 1);
    if (!r.ok) throw new Error("the lay is refused");
    expect(trainOf(r.state)!.cars).toEqual({ "1": hand[0], "2": hand[1] });
    expect(handOf(r.state)).toEqual([cars[0]]);
  });

  // Regression (random trains, 2026-12-22): cards laid with the end of the turn left the hand one by one, so what the first
  // set off as it took its place coupled the second from the hand, and that one then stood on two carriages.
  it("is out of the hand, with every other laid, before the first of them takes its place", () => {
    const calls = gameWith({ headbutt: { coupled: [{ do: "on", hears: "lost", who: "self", then: [{ do: "couple", from: "hand", n: "all" }] }] } });
    const { s, hand, cars } = fightWith(calls, { hand: ["brace", "brace"], cars: ["headbutt"], fittings: ["swing_coupling"], energy: 3 });
    const { after } = forecastWork(calls, s, `${hand[0]!}@1,${hand[1]!}@2`)!;
    expect(trainOf(after)!.cars).toEqual({ "1": hand[0], "2": hand[1], "3": cars[0] });
  });
});
