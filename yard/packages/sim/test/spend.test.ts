// T2's leaf spend scoring against brute force (bible part 1 section 9, Fork 9: "100% match on sampled turns";
// gap-search-bot-cost rec 1): one spend option per signature (plain cards by their symbols) reaches the same best
// value as every legal (spend, optional first) pair, on random hands from the noir content and from part 4's
// vocabulary content (Spent: texts, cardSpent triggers, endOfTurnKeep, spendFromWindow, Both, Pocket, optional
// steps, Grease Palm's spend limit). The whole turn against brute force is search.soak.test.ts.

import { describe, expect, it } from "vitest";
import type { CaseDef } from "@yard/core";
import { enemyId } from "@yard/core";
import { caseOf, symbolsGoal } from "../../content-noir/test/verify/helpers.ts";
import { EVAL_WEIGHTS, leafValue } from "../src/index.ts";
import { gameWith } from "./fixtures/first-game.ts";
import { games, randomTurn } from "./random-turns.ts";

describe("leaf spend scoring", () => {
  for (const [name, game] of games) {
    it(`matches full spend enumeration on random ${name} hands`, () => {
      let compared = 0;
      let groupedAway = 0;
      for (let i = 0; i < 300; i++) {
        const state = randomTurn(game, i, i % 2 === 0);
        if (state === null) continue;
        const counter = { steps: 0 };
        const grouped = leafValue(game, state, EVAL_WEIGHTS, counter, false);
        const before = counter.steps;
        const full = leafValue(game, state, EVAL_WEIGHTS, counter, true);
        groupedAway += counter.steps - before - before;
        expect(grouped.value, `state ${i}`).toBeCloseTo(full.value, 9);
        compared++;
      }
      expect(compared).toBeGreaterThan(150);
      // The grouping must actually save work on this content.
      expect(groupedAway).toBeGreaterThan(0);
    }, 60_000);
  }

  // Found by the vocabulary hands above (2026-12-22): where the room's rule keeps in your hand what you do not spend, two
  // cards of the same symbols are not one choice, since the other one is played next turn. The search saw one of them.
  it("sees which of two cards alike in symbols is spent, where the other stays in the hand", () => {
    const room: CaseDef = {
      ...caseOf("t_kept_hand", { enemies: [enemyId("mugger")], steps: [{ key: "one", goals: [symbolsGoal(5, "key", "lens")] }, { key: "two", goals: [symbolsGoal(5, "lips", "boot")] }], beats: [[0, 1]] }),
      mech: { case: { rule: { id: "the_tune" } } },
    };
    const game = gameWith({ cases: [room] });
    let compared = 0;
    for (let i = 0; i < 300; i++) {
      const state = randomTurn(game, i, i % 2 === 0, room.id);
      if (state === null) continue;
      const value = (all: boolean) => leafValue(game, state, EVAL_WEIGHTS, { steps: 0 }, all).value;
      expect(value(false), `state ${i}`).toBeCloseTo(value(true), 9);
      compared++;
    }
    expect(compared).toBeGreaterThan(150);
  }, 60_000);
});
