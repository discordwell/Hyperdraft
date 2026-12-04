// T2 and drinking's third design (rules 165-172; BRIEF 5.3, 2026-12-04): the
// leaf prices Drunk from what it will cost the deck's next turns, the drinking
// relics change that price, and T2 fires each relic when its turn comes. The
// marks are set by hand; T2 plans on a public sample, and its first play is
// made for real.

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { edit, enc, flatEvents, start } from "../../content-noir/test/verify/helpers.ts";
import { EVAL_WEIGHTS, T2_DEFAULTS, determinize, drunkCost, evaluate, searchTurn, simIn } from "../src/index.ts";

/** Ninth Street (Mugger 26 HP, Pickpocket 14 HP) with this hand on top. */
const at = (hand: string[], relics: string[], drunk = 0): GameState =>
  edit(start(noir, { case: "ninth_street_shakedown", deck: [...hand, "duck", "duck", "snoop", "snoop", "duck", "duck", "snoop"], relics }), (c) => void (enc(c).player.drunk = drunk));
const missAt = (s: GameState, ...places: number[]) => edit(s, (c) => void places.forEach((i) => (enc(c).piles.hand[i]!.miss = true)));
const deadAt = (s: GameState, ...places: number[]) => edit(s, (c) => void places.forEach((i) => (enc(c).piles.hand[i]!.dead = true)));

/** T2's first play from the state, made in the real game: the card it played and the relics whose triggers fired. */
function firstPlay(s: GameState): { card: string; fired: string[] } {
  const first = searchTurn(noir, determinize(noir, s, 7), T2_DEFAULTS, { steps: 0 }).plans[0]!.plays[0]!;
  if (first.t !== "play") throw new Error(`T2 ended the turn: ${JSON.stringify(first)}`);
  const r = step(noir, s, first);
  if (!r.ok) throw new Error("rejected");
  const fired = flatEvents(r.events).flatMap((e) => (e.e === "triggered" ? [(e["by"] as { relic?: string }).relic ?? ""] : []));
  return { card: s.run.deck[first.card]!.card, fired };
}

/** T2's plays for the whole turn, made in the real game: the cards it played and the relics whose triggers fired. */
function wholeTurn(s: GameState): { cards: string[]; fired: string[] } {
  const plan = searchTurn(noir, determinize(noir, s, 7), T2_DEFAULTS, { steps: 0 }).plans[0]!;
  let state = s;
  const cards: string[] = [];
  const fired: string[] = [];
  for (const a of plan.plays) {
    if (a.t !== "play") break;
    const r = step(noir, state, a);
    if (!r.ok) break;
    cards.push(state.run.deck[a.card]!.card);
    fired.push(...flatEvents(r.events).flatMap((e) => (e.e === "triggered" ? [(e["by"] as { relic?: string }).relic ?? ""] : [])));
    state = r.state;
  }
  return { cards, fired };
}

describe("T2 fires the drinking relics when the marks give it the chance", () => {
  it("Bootlegger's Truck: with two Attacks marked to miss and two enemies standing, it swings, and the miss brings the Truck down", () => {
    const { card, fired } = firstPlay(missAt(at(["haymaker", "jab", "duck", "duck", "snoop"], ["bootleggers_truck"]), 0, 1));
    expect(["haymaker", "jab"]).toContain(card);
    expect(fired).toEqual(["bootleggers_truck"]);
  });

  it("Hair of the Dog: with a Case File whose symbols are dead and a Shot of Rye, its turn drinks, which gives the symbols back", () => {
    const s = deadAt(at(["case_file", "shot_of_rye", "duck", "duck", "snoop"], ["hair_of_the_dog"]), 0);
    const { cards, fired } = wholeTurn(s);
    expect(cards).toContain("shot_of_rye");
    expect(fired).toContain("hair_of_the_dog");
  });
});

describe("T2's leaf prices Drunk by what it costs the next turns", () => {
  const sim = (relics: string[], drunk: number, hand = ["jab", "duck", "snoop", "duck", "jab", "duck"]) => simIn(noir, at(hand, relics, drunk));
  const cost = (relics: string[], drunk: number) => drunkCost(sim(relics, drunk), EVAL_WEIGHTS);

  it("costs nothing up to 2, and more at each Drunk above it", () => {
    const costs = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((d) => cost([], d));
    expect(costs.slice(0, 3)).toEqual([0, 0, 0]);
    for (let d = 3; d <= 10; d++) expect(costs[d]!, `Drunk ${d}`).toBeGreaterThan(costs[d - 1]!);
    expect(evaluate(sim([], 2), EVAL_WEIGHTS) - evaluate(sim([], 5), EVAL_WEIGHTS)).toBeCloseTo(costs[5]!, 6);
  });

  it("Rosa's Tab, Iron Liver and the Truck each make a night cheaper; Hair of the Dog too, in a deck with drinks", () => {
    const none = cost([], 6);
    for (const r of ["rosas_tab", "iron_liver", "bootleggers_truck"]) expect(cost([r], 6), r).toBeLessThan(none);
    const drinks = ["jab", "bourbon", "snoop", "shot_of_rye", "jab", "duck"];
    expect(drunkCost(sim(["hair_of_the_dog"], 6, drinks), EVAL_WEIGHTS)).toBeLessThan(drunkCost(sim([], 6, drinks), EVAL_WEIGHTS));
  });

  it("a deck with no Attack card pays nothing for misses, only for dead symbols", () => {
    const skills = ["duck", "snoop", "duck", "snoop", "case_file", "duck"];
    expect(drunkCost(sim([], 3, skills), EVAL_WEIGHTS)).toBe(0);
    expect(drunkCost(sim([], 4, skills), EVAL_WEIGHTS)).toBeGreaterThan(0);
  });
});
