// Fights that cannot end (the fire census, notes/integrate-4a.notes.md): a
// random deck that can neither close its case nor lose. Rule 159, late
// Stalling, ended them until encounter v2 deleted it with Heat (2026-12-04;
// the owner: "I don't want a timer."). The model's replacements are an elite
// or boss that grows (its lint 17) and waves that run out. Each is written as
// the check it must pass, and those still open are marked as failing
// (it.fails): when a later step ends them, the mark comes off. Step A2's
// waves ended the Night Shift seed: the deck cannot spend, but it kills the
// coal cellar's rats, the cleared room brings the last wave, and clearing it
// again passes the case by fighting (rule 181) on turn 6.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import type { Policy } from "../src/index.ts";
import { encounterState, greedyPolicy, playEncounter, rand, randomEncounterSetup, randomPolicy } from "../src/index.ts";

/**
 * Encounter seeds as the census numbers them (7_000_003 on, greedy) and as
 * `pnpm sim` numbers them (1_000_003 on, random), each set up and played as
 * that tool plays it. A seed is a stalemate when the fight is still going
 * after 3000 actions.
 */
const STALEMATES: readonly { readonly seed: number; readonly policy: Policy; readonly what: string; readonly open: boolean }[] = [
  { seed: 7_003_430, policy: greedyPolicy, what: "two Night Shifts leave no spends against the coal cellar's rats", open: false },
  { seed: 7_000_651, policy: greedyPolicy, what: "a deck with no Attack card against the Defeat step of Sorkin's Vault", open: true },
  { seed: 7_000_858, policy: greedyPolicy, what: "a deck with no Attack card against the Defeat step on Cable Street", open: true },
  { seed: 1_000_775, policy: randomPolicy, what: "a random deck that cannot finish the Roofs (found by pnpm sim after Stalling went)", open: true },
];

function play(seed: number, policy: Policy) {
  const r = rand(seed);
  const setup = randomEncounterSetup(noir, r);
  return playEncounter(noir, encounterState(noir, setup, seed), r, { cap: 3000, deep: false, policy });
}

describe("a fight that can neither be closed nor lost still ends (open since Stalling went, 2026-12-04)", () => {
  for (const { seed, policy, what, open } of STALEMATES) {
    (open ? it.fails : it)(`seed ${seed}: ${what}`, () => {
      expect(play(seed, policy).outcome).not.toBe("capped");
    });
  }
});
