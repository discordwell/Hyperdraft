// C3's work in one decision is bounded (A5 r2, 2026-12-21; block world's late note LN748). Its rollouts rung played a
// decision of 3,367,742 engine steps there: width x rollouts x horizon turn searches, with nothing to stop them. A
// decision now starts no round of rollouts (every candidate on one sample) once it has made `maxSteps`, and plays the
// first round and every round it starts whole. Held on the X4 fixture.

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { caseId, observe } from "@yard/core";
import type { EncounterSetup, PublicModel } from "../../src/index.ts";
import { BOT_DEFAULTS, C3_DEFAULTS, EncounterSearchBot, encounterState, publicModel } from "../../src/index.ts";
import { fixture } from "./fixture.ts";

function fight(seed: number): GameState {
  const deck = ["scaffold_strike", "scaffold_guard", "scaffold_strike", "scaffold_guard", "scaffold_strike", "scaffold_guard", "scaffold_strike", "scaffold_guard", "scaffold_strike", "scaffold_guard"];
  const setup: EncounterSetup = { caseId: caseId("scaffold_first"), difficulty: "regular", soured: false, deck: deck.map((card) => ({ card: card as never, upgraded: false })), relics: [], flags: [], hp: 60 };
  return encounterState(fixture, setup, seed);
}

/** A PublicModel that counts the rollout samples C3 asks for (k >= 1): one a candidate a round. */
function counted(truth: GameState): { model: PublicModel; asked: () => number } {
  const inner = publicModel(fixture, truth);
  let n = 0;
  return {
    asked: () => n,
    model: { game: fixture, key: inner.key, sample: (k) => (k >= 1 && n++, inner.sample(k)) },
  };
}

/** One decision at `maxSteps`: the rollout samples it asked for and its steps. */
function decide(state: GameState, maxSteps: number): { readonly asked: number; readonly steps: number } {
  const p = { ...C3_DEFAULTS(BOT_DEFAULTS.t2), width: 3, rollouts: 4, horizon: 2, maxSteps };
  const { model, asked } = counted(state);
  const d = new EncounterSearchBot(fixture, BOT_DEFAULTS, p).decide(observe(fixture, state), model);
  return { asked: asked(), steps: d.steps };
}

describe("C3's work in one decision", () => {
  it("past its steps it starts no further round of rollouts, and below them it plays every round", () => {
    for (const seed of [3, 7, 11]) {
      const state = fight(seed);
      const free = decide(state, Number.POSITIVE_INFINITY);
      const bound = decide(state, 0);
      // Every round asks one sample a candidate; the first round is always played.
      expect(free.asked % 4).toBe(0);
      expect(bound.asked).toBe(free.asked / 4);
      expect(bound.steps).toBeLessThan(free.steps);
    }
  }, 60_000);
});
