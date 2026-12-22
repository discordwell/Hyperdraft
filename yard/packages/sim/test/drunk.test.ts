// T2 and drinking's third design (rules 165-172; BRIEF 5.3, 2026-12-04): the
// leaf prices Drunk from what it will cost the deck's next turns, the drinking
// relics change that price, and T2 fires each relic when its turn comes. The
// marks are set by hand; T2 plans on a public sample, and its first play is
// made for real.

import { describe, expect, it } from "vitest";
import type { ActionDef, EnemyDef, GameState } from "@yard/core";
import { actionId, enemyId, observe, step } from "@yard/core";
import { gameWith, noir } from "./fixtures/first-game.ts";
import { readFileSync } from "node:fs";
import { caseOf, edit, enc, flatEvents, start } from "../../content-noir/test/verify/helpers.ts";
import { EVAL_WEIGHTS, SearchBot, T2_DEFAULTS, determinize, drunkCost, evaluate, publicModel, searchTurn, simIn } from "../src/index.ts";

/**
 * Ninth Street as these tests were written on it, before encounter v2's batch B2 (2026-12-04) gave it two steps: a
 * Mugger (26 HP) and a Pickpocket (14 HP), and one step, 5 of boot or lips.
 */
const ninth = gameWith({ cases: [caseOf("t_ninth_street", { enemies: ["mugger", "pickpocket"] as never, steps: [{ key: "run_them_off", goals: [{ goal: "symbols", accepts: ["boot", "lips"], count: 5 }] as never }] })] });

/** That Ninth Street with this hand on top. */
const at = (hand: string[], relics: string[], drunk = 0): GameState =>
  edit(start(ninth, { case: "t_ninth_street", deck: [...hand, "duck", "duck", "snoop", "snoop", "duck", "duck", "snoop"], relics }), (c) => void (enc(c).player.drunk = drunk));
const missAt = (s: GameState, ...places: number[]) => edit(s, (c) => void places.forEach((i) => (enc(c).piles.hand[i]!.miss = true)));
const deadAt = (s: GameState, ...places: number[]) => edit(s, (c) => void places.forEach((i) => (enc(c).piles.hand[i]!.dead = true)));

/** T2's first play from the state, made in the real game: the card it played and the relics whose triggers fired. */
function firstPlay(s: GameState): { card: string; fired: string[] } {
  const first = searchTurn(ninth, determinize(ninth, s, 7), T2_DEFAULTS, { steps: 0 }).plans[0]!.plays[0]!;
  if (first.t !== "play") throw new Error(`T2 ended the turn: ${JSON.stringify(first)}`);
  const r = step(ninth, s, first);
  if (!r.ok) throw new Error("rejected");
  const fired = flatEvents(r.events).flatMap((e) => (e.e === "triggered" ? [(e["by"] as { relic?: string }).relic ?? ""] : []));
  return { card: s.run.deck[first.card]!.card, fired };
}

/** T2's plays for the whole turn, made in the real game: the cards it played and the relics whose triggers fired. */
function wholeTurn(s: GameState): { cards: string[]; fired: string[] } {
  const plan = searchTurn(ninth, determinize(ninth, s, 7), T2_DEFAULTS, { steps: 0 }).plans[0]!;
  let state = s;
  const cards: string[] = [];
  const fired: string[] = [];
  for (const a of plan.plays) {
    if (a.t !== "play") break;
    const r = step(ninth, state, a);
    if (!r.ok) break;
    cards.push(state.run.deck[a.card]!.card);
    fired.push(...flatEvents(r.events).flatMap((e) => (e.e === "triggered" ? [(e["by"] as { relic?: string }).relic ?? ""] : [])));
    state = r.state;
  }
  return { cards, fired };
}

describe("T2 fires the drinking relics when the marks give it the chance", () => {
  // tune-attrition (2026-12-05): with the Mugger swinging from turn 1 it may Duck first, so the whole turn is read.
  it("Bootlegger's Truck: with two Attacks marked to miss and two enemies standing, it swings, and the miss brings the Truck down", () => {
    const { cards, fired } = wholeTurn(missAt(at(["haymaker", "jab", "duck", "duck", "snoop"], ["bootleggers_truck"]), 0, 1));
    expect(cards.some((c) => c === "haymaker" || c === "jab")).toBe(true);
    expect(fired).toContain("bootleggers_truck");
  });

  it("Hair of the Dog: with a Case File whose symbols are dead and a Shot of Rye, its turn drinks, which gives the symbols back", () => {
    const s = deadAt(at(["case_file", "shot_of_rye", "duck", "duck", "snoop"], ["hair_of_the_dog"]), 0);
    const { cards, fired } = wholeTurn(s);
    expect(cards).toContain("shot_of_rye");
    expect(fired).toContain("hair_of_the_dog");
  });
});

describe("T2's leaf prices Drunk by what it costs the next turns", () => {
  const sim = (relics: string[], drunk: number, hand = ["jab", "duck", "snoop", "duck", "jab", "duck"]) => simIn(ninth, at(hand, relics, drunk));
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

// Item 4 of game2-drink (2026-12-04): the expert values the new costs from what it can see, so it drinks past 2 when
// that wins the fight or saves real health, and not otherwise. "Wins" and "saves" are each set against a twin state
// that differs only in what the drink would buy: an enemy the extra energy cannot kill, an attack that is not coming.
describe("the expert drinks past 2 when it pays, and not otherwise", () => {
  const BRUTE = enemyId("drunk_brute");
  const WALL = enemyId("drunk_wall");
  const SLUGGER = enemyId("drunk_slugger");
  const IDLE = enemyId("drunk_idle");
  const foe = (id: typeof BRUTE, hp: number, hit: number): EnemyDef => {
    const a = { id: actionId("act"), name: "Act", effect: hit === 0 ? [] : [{ op: "attack", amount: hit, times: 1 }] } as ActionDef;
    return { id, name: id, acts: [1], role: "test", hp, pattern: { actions: [a], opener: [], then: { kind: "cycle", order: [a.id] }, swaps: [] }, triggers: [] } as EnemyDef;
  };
  const game = gameWith({
    enemies: [foe(BRUTE, 27, 3), foe(WALL, 60, 3), foe(SLUGGER, 200, 30), foe(IDLE, 200, 0)],
    cases: [
      caseOf("drunk_kill", { enemies: [BRUTE], steps: [{ key: "down", goals: [{ goal: "defeat", enemy: BRUTE }] as never }] }),
      caseOf("drunk_wall", { enemies: [WALL], steps: [{ key: "down", goals: [{ goal: "defeat", enemy: WALL }] as never }] }),
      caseOf("drunk_hit", { enemies: [SLUGGER], steps: [{ key: "long", goals: [{ goal: "symbols", accepts: ["boot", "lens", "lips", "key", "book"], count: 60 }] as never }] }),
      caseOf("drunk_calm", { enemies: [IDLE], steps: [{ key: "long", goals: [{ goal: "symbols", accepts: ["boot", "lens", "lips", "key", "book"], count: 60 }] as never }] }),
    ],
  });
  const FILL = ["jab", "jab", "jab", "jab", "jab", "duck", "duck", "duck", "duck", "duck"];
  /** T2's whole turn from `s`, its plays made for real: the Drunk it ends the turn's plays at, and whether the encounter was won. */
  function drinksTo(s: GameState): { drunk: number; won: boolean } {
    const plan = searchTurn(game, determinize(game, s, 7), T2_DEFAULTS, { steps: 0 }).plans[0]!;
    let state = s;
    for (const a of plan.plays) {
      if (a.t !== "play") break;
      const r = step(game, state, a);
      if (!r.ok) break;
      state = r.state;
      if (state.screen.screen !== "encounter") return { drunk: -1, won: state.run.lastEncounter?.result === "victory" };
    }
    return { drunk: enc(state).player.drunk, won: false };
  }
  const at = (c: string, hand: string[], drunk: number) => edit(start(game, { case: c, deck: [...hand, ...FILL] }), (x) => void (enc(x).player.drunk = drunk));

  it("deep in the night it drinks once more when that kills the last enemy, and never for energy that buys nothing", () => {
    // Haymaker 15 and two Jabs 12 kill a 27 HP enemy for 4 energy: one Bourbon pays the fourth.
    expect(drinksTo(at("drunk_kill", ["bourbon", "haymaker", "jab", "jab", "bruise"], 8))).toEqual({ drunk: -1, won: true });
    // With one Jab, 3 energy plays everything: the Bourbon's energy has nothing to buy, even at Drunk 2.
    for (const d of [2, 5, 8]) expect(drinksTo(at("drunk_wall", ["bourbon", "haymaker", "jab", "bruise", "bruise"], d)).drunk, `Drunk ${d}`).toBe(d);
  });

  it("at Drunk 2 one more Jab on an enemy that lives is worth the 20% miss of the next turn, so it drinks to 3", () => {
    expect(drinksTo(at("drunk_wall", ["bourbon", "haymaker", "jab", "jab", "duck"], 2)).drunk).toBe(3);
  });

  it("at Drunk 4 it drinks to 5 for the Block that stops a 30-point hit, and not when nothing is coming", () => {
    const hand = ["bourbon", "duck", "duck", "duck", "duck"];
    expect(drinksTo(at("drunk_hit", hand, 4)).drunk).toBe(5);
    expect(drinksTo(at("drunk_calm", hand, 4)).drunk).toBe(4);
  });
});

// Regression (tune-midcheck B2, 2026-12-06): the expert drank itself to Drunk 9-10 in a long elite and kept drinking
// (confirm seed 2007570, Twelve Dollars and a Watch on day 11). The fixture is its turn 4, as the expert's run reached
// it: Drunk 5, a 15-card deck holding five drinks, the Peacoat behind his Goons. With 0.7 for each later turn of Drunk
// (drunkLater) it spent its 3 energy on Gumshoe and Rough Up, drew Absinthe with Case File and drank it, to Drunk 7,
// for three cards it had no energy left to play. A competent player does not drink for cards it cannot use.
// Since 2026-12-06 (Exposed kept a turn, Shaken a third, Jimmy an Attack) the line changed: Case File+, Rough Up on the
// Peacoat, then Absinthe with 1 energy left for what it draws. The defect this holds is the original one: drinking for
// cards with no energy left to play any of them.
describe("T2 does not drink for cards it cannot use", () => {
  it("at Drunk 5 in a long elite, it never drinks Absinthe with no energy left", () => {
    const s = JSON.parse(readFileSync(new URL("./fixtures/drunk-lock-turn4.json", import.meta.url), "utf8")) as GameState;
    expect(enc(s).player.drunk).toBe(5);
    const bot = new SearchBot(noir);
    const played: string[] = [];
    const energyAtAbsinthe: number[] = [];
    let state = s;
    for (let g = 0; g < 30 && state.screen.screen === "encounter" && enc(state).turn === 4; g++) {
      const obs = observe(noir, state);
      const key = bot.decide(obs, publicModel(noir, state)).key;
      const action = obs.legal.find((l) => l.key === key)!.action;
      if (action.t === "play") {
        const card = state.run.deck[action.card]!.card;
        played.push(card);
        if (card === "absinthe") energyAtAbsinthe.push(enc(state).player.energy);
      }
      const r = step(noir, state, action);
      if (!r.ok) throw new Error(`rejected ${key}`);
      state = r.state;
    }
    expect(played.length).toBeGreaterThan(1);
    expect(energyAtAbsinthe.every((e) => e > 0)).toBe(true);
  });
});
