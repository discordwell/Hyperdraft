// C3, the player that plays its candidates out, on a turn whose only choice is how it ends (block world, 2026-12-21). There
// it had one candidate and played every turn as T2 does, so two players told a lead one number, 300 Hard runs alike to the
// last health curve; and one decision of it took 3,367,742 engine steps, with nothing to stop it.

import { expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { caseId, observe } from "@yard/core";
import { BOT_DEFAULTS, C3_DEFAULTS, EncounterSearchBot, encounterState, publicModel, searchTurn } from "../../src/index.ts";
import { fixture } from "./fixture.ts";

const deck = Array.from({ length: 10 }, (_, i) => ({ card: (i % 2 === 0 ? "scaffold_strike" : "scaffold_guard") as never, upgraded: false }));
const fight = (seed: number): GameState => encounterState(fixture, { caseId: caseId("scaffold_first"), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 60 }, seed);

/** One decision of three candidates and four rounds: how many futures it played out, one a candidate a round, and its steps. */
function decide(state: GameState, maxSteps: number): { readonly futures: number; readonly steps: number } {
  const model = publicModel(fixture, state);
  let futures = 0;
  const player = new EncounterSearchBot(fixture, BOT_DEFAULTS, { ...C3_DEFAULTS(BOT_DEFAULTS.t2), width: 3, rollouts: 4, horizon: 2, maxSteps });
  const { steps } = player.decide(observe(fixture, state), { game: fixture, key: model.key, sample: (k) => (k >= 1 && futures++, model.sample(k)) });
  return { futures, steps };
}

it("weighs several ends of a turn that has one plan, and past its steps starts no further round", () => {
  for (const seed of [3, 7, 11]) {
    const state = fight(seed);
    expect(searchTurn(fixture, state, BOT_DEFAULTS.t2, { steps: 0 }).plans).toHaveLength(1);
    const [free, bound] = [decide(state, Number.POSITIVE_INFINITY), decide(state, 0)];
    expect(free.futures).toBeGreaterThan(4);
    expect(bound.futures).toBe(free.futures / 4);
    expect(bound.steps).toBeLessThan(free.steps);
  }
});
