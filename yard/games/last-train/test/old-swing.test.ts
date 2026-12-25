// Swing Coupling ("You may couple a card on a loaded carriage, once a turn on each. The old card comes back to your hand."), on the pack's
// own fights through core's step. Regression (a player's look, 2026-12-21): the old card came back as the turn ended,
// so it was discarded with the rest of the hand and never used. A loaded carriage takes one card a turn.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { legalAction, legalActions, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { CardKey, FittingKey } from "../content/keys.ts";
import { card, fight, fitting } from "../content/keys.ts";
import { forecastWork, layAhead, turnAhead } from "../mechanics/train/forecast.ts";
import { fightStart, trainOf } from "../players/record.ts";
import { fightWith, gameWith } from "./helpers-old/own-cards.ts";
import { edit } from "./helpers-old/train-fixture.ts";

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

  it("activates as the turn ends, once, as any laid card does, and the turn ahead says so", () => {
    const { s } = loaded();
    const gun = handOf(s).find((u) => kindOf(s, u) === "rivet_gun") ?? handOf(s).find((u) => kindOf(s, u) === "headbutt")!;
    const after = act(s, `mech:train:lay:${gun}@1`);
    const a = turnAhead(game, after, "")!;
    // The gang's Drag holds it through the pass after.
    expect(a.cars.filter((w) => w.card === gun).map((w) => w.when)).toEqual(["laid"]);
    expect(layAhead(game, s, { card: gun, flatcar: 1 }, "")).toEqual(a);
    const foe = encOf(after).enemies[0]!;
    const done = act(after, "endTurn:");
    expect(encOf(done).enemies[0]!.hp).toBe(a.foes[String(foe.uid)]!.n);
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

  it("gives its place to no other card this turn, and says why; the next turn it does", () => {
    const { s } = loaded();
    const [a, b] = handOf(s) as [number, number];
    const over = act(s, `mech:train:lay:${a}@1`);
    expect(legalAction(game, over, `mech:train:lay:${b}@1`)).toBeNull();
    expect(legalAction(game, over, `endTurn:${b}@1`)).toBeNull();
    const r = step(game, over, { t: "mech", id: "train", payload: `lay:${b}@1` });
    const [on, held] = [a, b].map((uid) => game.content.cards[over.run.deck[uid as never]!["card"]]!.name);
    expect(r.ok ? null : r.rejected).toMatchObject({ why: `${on} was coupled over another card this turn, so no card takes its place: couple ${held} on another carriage` });
    const next = act(over, "endTurn:");
    expect(legalAction(game, next, `mech:train:lay:${handOf(next)[0]!}@1`)).not.toBeNull();
  });

  // Regression: a card laid over, back in the hand and laid once more was kept twice among the turn's laid cards.
  it("a card laid over, taken back by a card played and laid again activates once as the turn ends", () => {
    const own = gameWith({ headbutt: { cost: 0, played: [{ do: "destroy", who: "front", to: "hand" }] } });
    const { s, hand } = fightWith(own, { hand: ["rivet_gun", "headbutt"], cars: ["brace"], fittings: ["swing_coupling"], energy: 5 });
    const [gun, off] = [hand[0]!, hand[1]!] as const;
    const did = [`mech:train:lay:${gun}@1`, `play:${off}`].reduce((x, key) => {
      const r = step(own, x, legalAction(own, x, key)!.action);
      if (!r.ok) throw new Error(`${key} is refused`);
      return r.state;
    }, s);
    expect(handOf(did)).toContain(gun);
    expect(turnAhead(own, did, `${gun}@2`)!.cars.filter((w) => w.card === gun && w.when === "laid")).toHaveLength(1);
  });

  it("is refused without the fitting and past the energy left, and is listed for no search", () => {
    const bare = loaded([]);
    expect(legalAction(game, bare.s, `mech:train:lay:${handOf(bare.s)[0]!}@1`)).toBeNull();
    const { s } = loaded();
    let spent = s;
    for (const f of [1, 2, 3]) spent = act(spent, `mech:train:lay:${handOf(spent)[0]!}@${f}`);
    expect(encOf(spent).player.energy).toBe(0);
    expect(legalAction(game, spent, `mech:train:lay:${handOf(spent)[0]!}@4`)).toBeNull();
    expect(legalActions(game, s).some((l) => String(l.key).startsWith("mech:train:lay:"))).toBe(false);
  });
});

// Regression (2026-12-24): with Swing Coupling and Knuckle Coupler, where a card that came back to the hand is laid for nothing, two
// cards were laid over each other for nothing without end, and each time every foe took Swing Coupling's hit, and a Powder Car's.
describe("a turn of cards laid over each other for nothing", () => {
  it("ends: whoever makes any lay there is, for as long as there is one, runs out of them", () => {
    let s = act(start(["powder_car", "powder_car", "powder_car", "brace", "brace", "brace", "brace"], ["swing_coupling", "knuckle_coupler"]), "endTurn:");
    const couple = handOf(s).slice(0, 2);
    s = act(s, `endTurn:${couple[0]!}@1,${couple[1]!}@2`);
    const anyLay = (): string | undefined => handOf(s).flatMap((uid) => [1, 2, 3, 4].map((f) => `mech:train:lay:${uid}@${f}`)).find((key) => legalAction(game, s, key) !== null);
    let lays = 0;
    for (let key = anyLay(); key !== undefined && lays < 50; key = anyLay()) {
      s = act(s, key);
      lays++;
    }
    // One on each of the four carriages, and no more.
    expect(lays).toBeGreaterThan(2);
    expect(lays).toBeLessThanOrEqual(4);
  });
});

describe("a card laid over a loaded carriage, in company", () => {
  const own = gameWith({ headbutt: { coupled: [{ do: "on", hears: "lost", who: "self", then: [{ do: "couple", from: "discard", n: 1 }] }] }, dining_car: { coupled: [{ do: "while", what: "safe", who: "all" }] } });
  const layOver = (s: GameState, uid: number, on: number) => step(own, s, { t: "mech", id: "train", payload: `lay:${uid}@${on}` });

  // Regression (random trains, 2026-12-22): the new card stood in the place of one that can't be destroyed, which was then on
  // no carriage and in no pile.
  it("is refused where the old card can't be destroyed, and says so", () => {
    const { s, hand } = fightWith(own, { hand: ["brace"], cars: ["dining_car", "brace"], fittings: ["swing_coupling"], energy: 3 });
    const r = layOver(s, hand[0]!, 2);
    expect(r.ok ? null : r.rejected).toMatchObject({ reason: "illegal", why: "Brace can't be destroyed, so no card takes its place: couple Brace on another carriage" });
    expect(legalActions(own, s).filter((l) => l.key.includes("@")).map((l) => l.key.split("@")[1])).not.toContain("2");
  });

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

  // Regression (a played run, 2026-12-24): the end of the turn took lays by a price that let the old card lay the ones after it
  // for nothing, though it was off the train by then: one lay at a time, the same three cost 1 energy more.
  it("takes with it what the old card laid for nothing: the lays of one end of the turn cost what they do made one by one", () => {
    const greased = gameWith({ headbutt: { coupled: [{ do: "while", what: "freeLays", first: 2 }] } });
    const { s, hand } = fightWith(greased, { hand: ["brace", "brace", "brace"], cars: ["headbutt"], fittings: ["swing_coupling"], energy: 1 });
    const [over, second, third] = [hand[0]!, hand[1]!, hand[2]!];
    expect(legalAction(greased, s, `endTurn:${over}@1,${second}@2`)).not.toBeNull();
    expect(legalAction(greased, s, `endTurn:${over}@1,${second}@2,${third}@3`)).toBeNull();
    // While the old card stays on, two lays are for nothing.
    const back = fightWith(greased, { hand: ["brace", "brace"], cars: ["headbutt"], fittings: ["swing_coupling"], energy: 0 });
    expect(legalAction(greased, back.s, `endTurn:${back.hand[0]!}@2,${back.hand[1]!}@3`)).not.toBeNull();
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
