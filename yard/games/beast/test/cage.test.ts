// The cage module over the engine (T4 unit cage; synthesis 13.1, 20.2 and 20.3): the promises the engine proves through
// the module, each an example written as a function of the game it plays, so a deliberate break runs the same example
// on a planted copy and fails. The promises of the rules alone are proved on a fake room (rules.test.ts); the dare's in
// dare.test.ts.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { mechState } from "../../../packages/core/src/index.ts";
import type { Entry } from "./helpers/cage-fixture.ts";
import { cageIn, edit, endTurn, fightOf, fixture, putIn, read } from "./helpers/cage-fixture.ts";

const DUCKS: readonly Entry[] = ["duck", "duck", "duck", "duck", "duck"];

/** The defining module's progress in the state's fight. */
const progressOf = (s: GameState, game: Game = fixture): number => {
  const es = read(s, game);
  return game.rules.mechanics.defining.progress!(es, mechState(es, game.rules.mechanics.defining));
};

// ---- promise 1 -----------------------------------------------------------------------------------------------------

// ---- promise 2 -----------------------------------------------------------------------------------------------------

// ---- promise 9 -----------------------------------------------------------------------------------------------------

// ---- promise 10 ----------------------------------------------------------------------------------------------------

// ---- promise 11 ----------------------------------------------------------------------------------------------------

// ---- promise 12 ----------------------------------------------------------------------------------------------------

// ---- promise 13 ----------------------------------------------------------------------------------------------------

// ---- promise 15 ----------------------------------------------------------------------------------------------------

// ---- promise 16 ----------------------------------------------------------------------------------------------------

// ---- promise 18 ----------------------------------------------------------------------------------------------------

// ---- promise 22 ----------------------------------------------------------------------------------------------------

// ---- promise 23 ----------------------------------------------------------------------------------------------------

/** Progress at each state of a fight with a door, a burst after it, and a boss's call: never lower than the last. */
function promise23(game: Game): void {
  const steps: number[] = [];
  let s = edit(fightOf("moths", DUCKS, { game }), (es, c) => {
    putIn(es, c, es.enc.enemies[0]!.uid);
    c.bars = 10;
  }, game);
  steps.push(progressOf(s, game));
  s = endTurn(s, "press", game).state;
  steps.push(progressOf(s, game));
  s = edit(s, (es, c) => {
    putIn(es, c, es.enc.enemies[0]!.uid, 3);
    c.bars = 0;
  }, game);
  steps.push(progressOf(s, game));
  s = endTurn(s, "press", game).state;
  expect(cageIn(s, game).cornered).not.toEqual({});
  steps.push(progressOf(s, game));
  expect(steps).toEqual([0, 0.5, 0.5, 0.5]);

  // The caller's second move calls a moth in; the moth of the room was caged on the first turn.
  const calls: number[] = [];
  let t = edit(fightOf("caller", DUCKS, { game }), (es, c) => {
    putIn(es, c, es.enc.enemies[1]!.uid);
    c.bars = 10;
  }, game);
  for (let turn = 0; turn < 2; turn++) {
    calls.push(progressOf(t, game));
    t = endTurn(t, "press", game).state;
  }
  calls.push(progressOf(t, game));
  expect(Object.keys(cageIn(t, game).arrived)).toHaveLength(1);
  expect(read(t, game).enc.enemies).toHaveLength(2);
  for (let i = 1; i < calls.length; i++) expect(calls[i]).toBeGreaterThanOrEqual(calls[i - 1]!);
  expect(calls.at(-1)).toBeCloseTo(1 / 3);
}

describe("promise 23: progress never falls", () => {
  it("promise 23: a burst after a cage, and a boss's call, each leave progress where it was", () => promise23(fixture));
});

// ---- the module's other members ------------------------------------------------------------------------------------
