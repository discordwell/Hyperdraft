// T2's search against brute force (bible part 1 section 9, Fork 9: "100% match on sampled turns"; gap-search-bot-cost
// rec 1): T2 with no beam and no node cap reaches the same best value as enumerating every order of plays and every
// spend at every node without a transposition table. The slow tier (loops-game, 2026-12-05): 240 turns searched both
// ways. The leaf's spend scoring is spend.test.ts.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "@yard/core";
import { cloneState, playActionsOf } from "@yard/core";
import type { LeafContext, SearchCounter } from "../src/index.ts";
import { EVAL_WEIGHTS, T2_DEFAULTS, applyInPlace, evaluate, leafValue, resolvePending, rootContext, searchTurn, simIn } from "../src/index.ts";
import { games, randomTurn } from "./random-turns.ts";

/** Every order of plays, every spend at every node, no transposition table, valued with the root's LeafContext; null past `budget` engine calls. */
function brute(game: Game, state: GameState, counter: SearchCounter, budget: number, ctx: LeafContext): number | null {
  if (counter.steps > budget) return null;
  let best = leafValue(game, state, EVAL_WEIGHTS, counter, true, ctx).value;
  for (const play of playActionsOf(simIn(game, state))) {
    const child = cloneState(state);
    const ces = simIn(game, child);
    applyInPlace(ces, play);
    counter.steps++;
    resolvePending(ces, counter);
    const v = ces.enc.outcome !== null ? evaluate(ces, EVAL_WEIGHTS, ctx) : brute(game, child, counter, budget, ctx);
    if (v === null) return null;
    best = Math.max(best, v);
  }
  return best;
}

describe("T2's tree", () => {
  for (const [name, game] of games) {
    it(`finds the brute-force best plan on random ${name} turns`, () => {
      const params = { ...T2_DEFAULTS, beam: 1e9, maxNodes: 1e9, chanceSamples: 0 };
      let compared = 0;
      for (let i = 0; i < 120; i++) {
        const state = randomTurn(game, 1000 + i, i % 2 === 0);
        if (state === null) continue;
        // A Habit in hand is valued once at the root (rootContext); both searches read that value.
        const ctx = rootContext(game, state, params, { steps: 0 });
        const exact = brute(game, state, { steps: 0 }, 20_000, ctx);
        if (exact === null) continue;
        const found = searchTurn(game, state, params, { steps: 0 }, ctx).plans[0]!.value;
        expect(found, `state ${1000 + i}`).toBeCloseTo(exact, 9);
        compared++;
      }
      expect(compared).toBeGreaterThan(50);
    }, 600_000);
  }
});
