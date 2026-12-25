// The waiter's window on a game whose creatures cannot strike the turn they join (ask T3-wait-first-strike): it held back
// every step that ends anything for a fight's first turns, where such a game holds almost nothing to hold back, so it
// played the plain player's line. A game that states the first turn a creature could strike (`measures.strikesFrom`)
// has the waiter play as the plain player before it and hold back from it; any other game, from turn 1 as before.

import { describe, expect, it } from "vitest";
import type { Game, Mechanic, Observation } from "@yard/core";
import { caseId } from "@yard/core";
import type { Bot } from "../src/index.ts";
import { Waiter, encounterState, makeBot, playWaitFight, readWait } from "../src/index.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";

const withMeasures = (measures: NonNullable<Mechanic["measures"]>): Game => ({
  ...scaffold,
  rules: { ...scaffold.rules, mechanics: { ...scaffold.rules.mechanics, defining: { ...scaffold.rules.mechanics.defining, measures } } },
});

/** The turns of the scaffold's first fight on which the waiter, holding back one turn, left the step to the plain player. */
function plainTurns(game: Game): number[] {
  const greedy = makeBot(game, { bot: "greedy" });
  const turns = new Set<number>();
  const plain: Bot = {
    name: "the plain player",
    reset: () => greedy.reset(),
    decide: (obs: Observation, model) => {
      if (obs.screen.view === "encounter") turns.add(obs.screen.turn);
      return greedy.decide(obs, model);
    },
  };
  const start = encounterState(game, { caseId: caseId("scaffold_first"), difficulty: "hard", soured: false, deck: scaffold.content.starterDeck.map((card) => ({ card, upgraded: false })), relics: [], flags: [], hp: 60 }, 1);
  const waiter = new Waiter(game, plain, 1, "safe");
  waiter.reset();
  playWaitFight(game, start, waiter, 4);
  return [...turns].sort((a, b) => a - b);
}

describe("the waiter's window", () => {
  // Stays: the player that waits played as the plain one, 22 December 2026.
  it("starts at the first turn a creature could strike where the game states it: the turn before is played as the plain player", () => {
    const turns = plainTurns(withMeasures({ strikesFrom: 2 }));
    expect(turns).toContain(1);
    expect(turns).not.toContain(2);
    expect(turns).toContain(3);
  });

  it("starts at turn 1 on a game that states nothing, as before", () => {
    for (const game of [scaffold, withMeasures({})]) {
      const turns = plainTurns(game);
      expect(turns).not.toContain(1);
      expect(turns).toContain(2);
    }
  });

  it("says where the window started in the reading, and nothing more on a game that states nothing", () => {
    const read = (game: Game) => readWait(game, () => makeBot(game, { bot: "greedy" }), "greedy", { seeds: [], difficulty: "hard", turns: 4, cap: 60, contentHash: "test" });
    expect(read(withMeasures({ strikesFrom: 2 })).from).toBe(2);
    expect(read(scaffold)).toEqual({ tool: "wait", contentHash: "test", arm: "greedy", turns: 4, runs: 0, tiers: [] });
  });
});
