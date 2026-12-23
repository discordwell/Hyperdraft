// C3 on a turn that is one end and no play (A5 r1, block world): the turn search returns one plan there, the end its
// leaf chose, and C3 took its candidates from the plans that start differently, so it had one candidate and played
// every turn as T2. Block world's rollouts rung and its reference played the same 300 Hard runs, every health curve
// alike. Held on the X4 fixture, whose cairn is laid from the hand as the turn ends and has no play.

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { caseId, legalAction, observe, step } from "@yard/core";
import type { EncounterSetup, PublicModel } from "../../src/index.ts";
import { BOT_DEFAULTS, C3_DEFAULTS, EncounterSearchBot, encounterState, publicModel, searchTurn } from "../../src/index.ts";
import { fixture } from "./fixture.ts";

function fight(seed: number): GameState {
  const deck = ["scaffold_strike", "scaffold_guard", "scaffold_strike", "scaffold_guard", "scaffold_strike", "scaffold_guard", "scaffold_strike", "scaffold_guard", "scaffold_strike", "scaffold_guard"];
  const setup: EncounterSetup = { caseId: caseId("scaffold_first"), difficulty: "regular", soured: false, deck: deck.map((card) => ({ card: card as never, upgraded: false })), relics: [], flags: [], hp: 60 };
  return encounterState(fixture, setup, seed);
}

/** A PublicModel that counts the rollout samples C3 asks for (k >= 1): `rollouts` a candidate. */
function counted(truth: GameState): { model: PublicModel; asked: () => number } {
  const inner = publicModel(fixture, truth);
  let n = 0;
  return {
    asked: () => n,
    model: {
      game: fixture,
      key: inner.key,
      sample: (k) => {
        if (k >= 1) n++;
        return inner.sample(k);
      },
    },
  };
}

describe("C3 on a turn that is one end", () => {
  it("weighs the leaf's other best ends, not only the one T2 chose", () => {
    const p = { ...C3_DEFAULTS(BOT_DEFAULTS.t2), width: 3, rollouts: 2, horizon: 1 };
    const bot = new EncounterSearchBot(fixture, BOT_DEFAULTS, p);
    let lone = 0;
    let wider = 0;
    for (const seed of [3, 7, 11]) {
      let state = fight(seed);
      bot.reset();
      for (let d = 0; d < 4 && state.screen.screen === "encounter" && state.screen.enc.outcome === null; d++) {
        if (searchTurn(fixture, state, BOT_DEFAULTS.t2, { steps: 0 }).plans.length === 1) lone++;
        const { model, asked } = counted(state);
        const decision = bot.decide(observe(fixture, state), model);
        if (asked() > p.rollouts) wider++;
        const res = step(fixture, state, legalAction(fixture, state, decision.key)!.action, { events: false });
        if (!res.ok) throw new Error("rejected");
        state = res.state;
      }
    }
    // The plant is live: the fixture's turns give the turn search one plan.
    expect(lone).toBeGreaterThan(3);
    // Before the fix every decision played the rollouts of one candidate.
    expect(wider).toBeGreaterThan(3);
  }, 60_000);
});
