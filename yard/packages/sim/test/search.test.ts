// T2's search against brute force (bible part 1 section 9, Fork 9: "100% match
// on sampled turns"; gap-search-bot-cost rec 1).
//
// 1. Leaf spend scoring: one spend option per signature (plain cards by their
//    symbols) reaches the same best value as every legal (spend, optional
//    first) pair, on random hands from the noir content and from part 4's
//    vocabulary content (Spent: texts, cardSpent triggers, endOfTurnKeep,
//    spendFromWindow, Both, Pocket, optional steps, Grease Palm's spend limit).
// 2. The whole turn: T2 with no beam and no node cap reaches the same best
//    value as enumerating every order of plays and every spend at every node
//    without a transposition table.

import { describe, expect, it } from "vitest";
import type { CardDef, CardId, Game, GameState } from "@yard/core";
import { cloneState, legalActions, playActionsOf, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { vocabGame } from "../../content-noir/test/verify/vocab-content.ts";
import type { LeafContext, SearchCounter } from "../src/index.ts";
import {
  EVAL_WEIGHTS,
  T2_DEFAULTS,
  applyInPlace,
  determinize,
  encounterState,
  evaluate,
  leafValue,
  rand,
  randomEncounterSetup,
  randomPolicy,
  resolvePending,
  rootContext,
  searchTurn,
  simIn,
} from "../src/index.ts";

/** Cards whose spending does more than place symbols, or that change the spend: Both, Pocket, a Spent: text, a spend-limit change, a Fill on the optional step. */
function taggedCards(game: Game): CardId[] {
  const tagged = (d: CardDef) =>
    d.type !== "junk" &&
    [d.base, d.upgraded].some(
      (f) => f.keywords.includes("both") || f.keywords.includes("pocket") || f.spent !== undefined || JSON.stringify(f.effect).includes('"spendLimit"') || JSON.stringify(f.effect).includes('"optional"'),
    );
  return Object.values(game.content.cards).filter(tagged).map((d) => d.id);
}

/** A player-phase state with no choice pending, a few random actions into a random encounter; null if the encounter ended. */
function randomTurn(game: Game, i: number, withTagged: boolean): GameState | null {
  const r = rand(31_000_000 + i);
  const setup = randomEncounterSetup(game, r);
  const extra = withTagged ? taggedCards(game) : [];
  const deck = [...setup.deck];
  for (let k = 0; k < 3 && extra.length > 0; k++) deck.push({ card: extra[r.below(extra.length)]!, upgraded: r.chance(0.3) });
  let state = encounterState(game, { ...setup, deck }, 31_000_000 + i);
  const moves = r.below(10);
  for (let m = 0; m < moves && state.screen.screen === "encounter"; m++) {
    const res = step(game, state, randomPolicy(r, legalActions(game, state)).action, { events: false });
    if (!res.ok) throw new Error("rejected");
    state = res.state;
  }
  for (let guard = 0; guard < 40 && state.screen.screen === "encounter" && state.screen.enc.pending !== null; guard++) {
    const res = step(game, state, legalActions(game, state)[0]!.action, { events: false });
    if (!res.ok) throw new Error("rejected");
    state = res.state;
  }
  if (state.screen.screen !== "encounter" || state.screen.enc.pending !== null || state.screen.enc.outcome !== null) return null;
  return determinize(game, state, 99 + i);
}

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

const games: readonly [string, Game][] = [
  ["noir", noir],
  ["vocabulary", vocabGame],
];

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
});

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
    }, 120_000);
  }
});
