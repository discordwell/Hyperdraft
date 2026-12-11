// Growth in every order (X4-contract.md; yard/notes/delve-why/WHY.md ask 1; ledger LN90), on the fixture's cairn. A
// stone weighs its place in the stack, so a guard pays by lifting the strike stacked on it: the guard is the set-up
// card, worth little alone. The cairn grew a stack upward only until this unit; the check plants the two ways a pair's
// worth is joint and fails a module that grows in one order, and the searching player at a narrow beam lays the guard
// under the strikes only when the stack grows in every order.

import { describe, expect, it } from "vitest";
import type { EncSim, Game, GameState, Mechanic } from "@yard/core";
import { caseId } from "@yard/core";
import type { EncounterSetup } from "../../src/index.ts";
import { NO_CONTEXT, T2_DEFAULTS, encounterState, growthOrderFaults, growthProbeStates, leafValue, setupMisses } from "../../src/index.ts";
import { cairn, echo, fixture, growStackUpward, stackOf } from "./fixture.ts";

const STRIKE = "scaffold_strike";
const GUARD = "scaffold_guard";

function withGrow(grow: (es: EncSim, payload: string) => string[]): Game {
  const defining: Mechanic = { ...cairn, endTurn: { ...cairn.endTurn!, search: { ...cairn.endTurn!.search, grow } } };
  return { ...fixture, rules: { ...fixture.rules, mechanics: { defining, risk: echo } } };
}

/** The one-order module the fixture was: a stone put on top only. */
const upward = withGrow(growStackUpward);

/** Its mirror: a stone put under the stack only. */
const downward = withGrow((es, payload) => growStackUpward(es, payload).map((p) => { const s = p.split(","); return [s.at(-1)!, ...s.slice(0, -1)].join(","); }));

function fight(deck: readonly string[], runSeed = 7, game: Game = fixture): GameState {
  const setup: EncounterSetup = { caseId: caseId("scaffold_first"), difficulty: "regular", soured: false, deck: deck.map((card) => ({ card: card as never, upgraded: false })), relics: [], flags: [], hp: 60 };
  return encounterState(game, setup, runSeed);
}

const handCards = (s: GameState): string[] => (s.screen.screen === "encounter" ? s.screen.enc.piles.hand.map((h) => s.run.deck[h.uid]!.card) : []);

describe("the growth contract's check: a planted two-card set-up", () => {
  const s0 = fight([STRIKE, GUARD, STRIKE, GUARD, STRIKE, GUARD, STRIKE, GUARD, STRIKE, GUARD]);

  it("the hand holds the pair: a guard and a strike", () => {
    expect(handCards(s0)).toContain(GUARD);
    expect(handCards(s0)).toContain(STRIKE);
  });

  it("growth in every order reaches every planted pair, both halves", () => {
    expect(setupMisses(fixture, s0)).toEqual([]);
    expect(growthOrderFaults(fixture)).toEqual([]);
  });

  it("growth upward only misses the set-up laid first: a card worth nothing until the card after it is laid", () => {
    const misses = setupMisses(upward, s0);
    expect(misses.length).toBeGreaterThan(0);
    expect(new Set(misses.map((m) => m.half))).toEqual(new Set(["set-up first"]));
    const faults = growthOrderFaults(upward);
    expect(faults.length).toBeGreaterThan(0);
    expect(faults.every((f) => f.code === "search.one-order")).toBe(true);
    expect(faults.map((f) => f.message).join("\n")).toContain("adds no card before the cards a payload holds");
  });

  it("growth downward only misses the pay-off laid second: a card worth nothing until it is laid after another", () => {
    const misses = setupMisses(downward, s0);
    expect(misses.length).toBeGreaterThan(0);
    expect(new Set(misses.map((m) => m.half))).toEqual(new Set(["pay-off second"]));
    expect(growthOrderFaults(downward).map((f) => f.message).join("\n")).toContain("adds no card after the cards a payload holds");
  });

  it("a module with no growth has nothing the beam prunes: every payload is a seed", () => {
    const defining: Mechanic = { ...cairn, endTurn: { ...cairn.endTurn!, search: { seeds: cairn.endTurn!.search.seeds } } };
    const flat: Game = { ...fixture, rules: { ...fixture.rules, mechanics: { defining, risk: echo } } };
    expect(growthOrderFaults(flat)).toEqual([]);
  });

  it("the probe reads each case's first turn with the starter and with the whole pool", () => {
    const states = growthProbeStates(fixture, 2);
    expect(states.length).toBe(2 * 2 * Object.keys(fixture.content.cases).length);
  });
});

describe("what the check stands for: the searching player at a narrow beam", () => {
  // Two strikes and three guards, the whole deck in hand: a stone weighs its place, so the guard under two strikes lifts
  // both (the cairn 1, then 2 x 3 and 3 x 3 struck), where the guard on top of them lifts nothing (3 and 6 struck).
  const s0 = fight([STRIKE, STRIKE, GUARD, GUARD, GUARD]);
  const best = (game: Game, beam: number) => leafValue(game, s0, T2_DEFAULTS.weights, { steps: 0 }, false, NO_CONTEXT, beam);
  const guardUnder = (payload: string): boolean => {
    const stack = stackOf(payload)!;
    const card = (uid: number) => s0.run.deck[uid as never]!.card;
    return stack.length === 3 && card(stack[0]!) === GUARD && stack.slice(1).every((u) => card(u) === STRIKE);
  };

  it("growing in every order, a beam of 1 lays the guard under two strikes", () => {
    expect(guardUnder(best(fixture, 1).payload)).toBe(true);
  });

  it("growing upward only, a beam of 2 keeps the strikes alone first and stacks the guard last; it is worth less", () => {
    const two = best(upward, 2);
    expect(guardUnder(two.payload)).toBe(false);
    expect(two.value).toBeLessThan(best(fixture, 1).value);
    // A beam wide enough to keep the guard alone finds it upward too: the fault is the order, met at a narrow beam.
    expect(guardUnder(best(upward, 20).payload)).toBe(true);
  });
});
