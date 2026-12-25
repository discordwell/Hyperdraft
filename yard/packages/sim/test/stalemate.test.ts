// The maintainer's rulings 10 and 11, 4 December 2026, after the owner's "I don't want a timer.": every fight can end,
// with no clock. These are the first game's that could not, found by playing it at random, each with the deck it drew.

import { expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import type { Policy } from "../src/index.ts";
import { encounterState, greedyPolicy, playEncounter, rand, randomEncounterSetup, randomPolicy } from "../src/index.ts";

it.each<readonly [why: string, seed: number, policy: Policy, at: string]>([
  ["no card may be spent, and rats keep coming", 7_003_430, greedyPolicy, "rats_in_the_coal_cellar_act1"],
  ["one foe must fall, and only the Jab no run can lose hits him", 7_000_651, greedyPolicy, "sorkins_vault"],
  ["the last page asks for symbols that never come together in one turn", 1_000_775, randomPolicy, "the_roofs"],
  ["nobody to fight, and at most one card to spend a turn", 7_000_974, randomPolicy, "a_truck_off_pier_nine_act1"],
])("a fight ends though %s", (_why, seed, policy, at) => {
  const r = rand(seed);
  const setup = { ...randomEncounterSetup(noir, r), caseId: at as ReturnType<typeof randomEncounterSetup>["caseId"] };
  expect(playEncounter(noir, encounterState(noir, setup, seed), r, { cap: 3000, deep: false, policy }).outcome).not.toBe("capped");
});
