// Two players' asks (delve T3-greedy-turn; beast T4-leaf-statuses).
//
// - G1 grows the turn's end a card at a time: on a game whose whole turn is the end-turn payload, the greedy player
//   played the searching player's rows exactly, so a stage asking for a greedy and a searching player got one player.
// - The leaf reads a status the game's table lacks as no stacks: beast's table without the classic four made every
//   leaf NaN, and the searching players lost every fight.

import { describe, expect, it } from "vitest";
import type { EncSim, Game, GameState, Mechanic } from "@yard/core";
import { caseId, createLog, encSim, observe } from "@yard/core";
import { T2_DEFAULTS, encounterState, evaluate, makeBot, publicModel } from "../src/index.ts";
import { cairn, echo, fixture, growStackUpward, stackOf } from "./contract/fixture.ts";

const upward: Game = (() => {
  const defining: Mechanic = { ...cairn, endTurn: { ...cairn.endTurn!, search: { ...cairn.endTurn!.search, grow: (es: EncSim, p: string) => growStackUpward(es, p) } } };
  return { ...fixture, rules: { ...fixture.rules, mechanics: { defining, risk: echo } } };
})();

function fight(deck: readonly string[]): GameState {
  return encounterState(fixture, { caseId: caseId("scaffold_first"), difficulty: "regular", soured: false, deck: deck.map((card) => ({ card: card as never, upgraded: false })), relics: [], flags: [], hp: 60 }, 7);
}

describe("the greedy player grows the turn's end a card at a time", () => {
  // Two strikes and three guards, all in hand; a stack grown upward. The search lays the guard under the strikes.
  const s0 = fight(["scaffold_strike", "scaffold_strike", "scaffold_guard", "scaffold_guard", "scaffold_guard"]);
  const stack = (bot: "greedy" | "t2") => {
    const key = makeBot(upward, { bot }).decide(observe(upward, s0), publicModel(upward, s0)).key;
    const cards = stackOf(key.replace(/^endTurn:/, ""))!.map((u) => s0.run.deck[u]!.card.replace("scaffold_", ""));
    return cards.join(",");
  };

  it("on a turn that is one payload, greedy and the search play different rows", () => {
    expect(stack("t2")).toBe("guard,strike,strike");
    expect(stack("greedy")).not.toBe("guard,strike,strike");
  });
});

describe("the leaf reads a status the game does not have as none", () => {
  // Stays: the Beast: every value was no number and every fight was lost, 11 December 2026.
  it("a foe and a player whose statuses lack the classic four leave a finite leaf", () => {
    const s = fight(["scaffold_strike", "scaffold_guard", "scaffold_strike", "scaffold_guard", "scaffold_strike"]);
    const es = encSim({ game: fixture, state: s, log: createLog(false) });
    const full = evaluate(es, T2_DEFAULTS.weights);
    for (const e of es.enc.enemies) e.statuses = {} as never;
    es.enc.player.statuses = {} as never;
    const bare = evaluate(es, T2_DEFAULTS.weights);
    expect(Number.isFinite(bare)).toBe(true);
    expect(bare).toBeCloseTo(full, 6);
  });
});
