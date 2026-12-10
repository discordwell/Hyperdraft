// Delve's statuses (BUILD.md X3; core statuses.ts): Rise, what a foe's hits gain as it rises and what an arrival gains
// for each noise level above the first, and Ravenous, what the caves' dark gives an unlit night thing, half starved
// (synthesis 2.11; story 12).
// Both add to each hit; the course sets Ravenous at each turn's start, so it never ticks on its own.
//
// Rise is first: core's `gainGrit` gives the first status that adds to hits. The classic four follow, unused by delve's
// content, because the turn search's leaf still reads a unit's statuses by those four keys (sim eval.ts `statusValue`)
// until it reads the game's table: without them each would read undefined and every leaf value would be NaN.

import type { StatusDef, StatusId, StatusTable } from "../../../packages/core/src/index.ts";
import { CLASSIC_STATUSES, ownStatus } from "../../../packages/core/src/index.ts";

/** Rise: each hit of its owner deals 1 more a stack, for the fight. */
export const RISE: StatusId = ownStatus("rise");
/** Ravenous: an unlit night thing in the caves deals more each hit (2.11); the course sets and clears its stacks. */
export const RAVENOUS: StatusId = ownStatus("ravenous");

const DELVE: readonly StatusDef[] = [
  // Each note opens with its status's name, as the chassis's own notes do: two notes under one foe could not be told
  // apart (T5 r2 looker-screen S7).
  // In a person's words (T5 r4 looker-rules R8, looker-screen S32): "adds 1 to each of its owner's hits a stack".
  { id: RISE, behaviour: "hitBonus", ticks: "never", name: "Rise", note: "Rise: each point adds 1 to every hit this foe makes, for the rest of the fight" },
  { id: RAVENOUS, behaviour: "hitBonus", ticks: "never", name: "Ravenous", note: "Ravenous: each point adds 1 to every hit this foe makes while it stands unlit in the caves' dark" },
];

/** The game's status table: delve's two, then the classic four the leaf reads by key. */
export const STATUSES: StatusTable = [...DELVE, ...CLASSIC_STATUSES];

/** Delve's own statuses, before the classic four. */
export const OWN_STATUSES: readonly StatusDef[] = DELVE;
