// Fights that could not end (the fire census, notes/integrate-4a.notes.md): a
// random deck that can neither close its case nor lose. Rule 159 makes every
// enemy turn from the 12th Heat turn on cost HP, so each of these now ends.

import { describe, expect, it } from "vitest";
import type { Game } from "@yard/core";
import { noir } from "@yard/content-noir";
import { encounterState, greedyPolicy, playEncounter, rand, randomEncounterSetup } from "../src/index.ts";

/**
 * Encounter seeds as the census numbers them (7_000_003 on), each set up and
 * played by the greedy policy as `pnpm sim:coverage` plays them. A seed is a
 * stalemate when, with rule 159 out of reach, the fight is still going after
 * 3000 actions; the first test below checks that of each. Rule 129's keyed
 * draws (2026-12-03) dealt 7_000_400's wine cellar so that greedy closes it,
 * so its class, two Night Shifts (spend limit 0), is now 7_003_430's.
 */
const STALEMATES = [
  { seed: 7_003_430, what: "two Night Shifts leave no spends against the coal cellar's rats" },
  { seed: 7_000_651, what: "a deck with no Attack card against the Defeat step of Sorkin's Vault" },
  { seed: 7_000_858, what: "a deck with no Attack card against the Defeat step on Cable Street" },
];

/** Noir with rule 159's every-turn Stalling out of reach. */
const without159: Game = { ...noir, content: { ...noir.content, economy: { ...noir.content.economy, stallingEveryTurnFrom: 1_000_000 } } };

function play(game: Game, seed: number) {
  const r = rand(seed);
  const setup = randomEncounterSetup(noir, r);
  return playEncounter(game, encounterState(game, setup, seed), r, { cap: 3000, deep: false, policy: greedyPolicy });
}

describe("rule 159: a fight that cannot be closed still ends", () => {
  for (const { seed, what } of STALEMATES) {
    it(`seed ${seed}: ${what}`, () => {
      expect(play(without159, seed).outcome, "a stalemate without rule 159").toBe("capped");
      const played = play(noir, seed);
      expect(played.outcome).not.toBe("capped");
      expect(played.counters.stalling).toBeGreaterThan(0);
    });
  }
});
