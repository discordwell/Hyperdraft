// Fights that could not end (the fire census, notes/integrate-4a.notes.md): a
// random deck that can neither close its case nor lose. Rule 159 makes every
// enemy turn from the 12th Heat turn on cost HP, so each of these now ends.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { encounterState, greedyPolicy, playEncounter, rand, randomEncounterSetup } from "../src/index.ts";

/** The census's seeds, played by the greedy policy as `pnpm sim:coverage` plays them. */
const STALEMATES = [
  { seed: 7_000_400, what: "two Night Shifts leave no spends against the wine cellar's rats" },
  { seed: 7_000_651, what: "a deck with no Attack card against the Defeat step of Sorkin's Vault" },
  { seed: 7_000_858, what: "a deck with no Attack card against the Defeat step on Cable Street" },
];

describe("rule 159: a fight that cannot be closed still ends", () => {
  for (const { seed, what } of STALEMATES) {
    it(`seed ${seed}: ${what}`, () => {
      const r = rand(seed);
      const setup = randomEncounterSetup(noir, r);
      const start = encounterState(noir, setup, seed);
      const played = playEncounter(noir, start, r, { cap: 3000, deep: false, policy: greedyPolicy });
      expect(played.outcome).not.toBe("capped");
      expect(played.counters.stalling).toBeGreaterThan(0);
    });
  }
});
