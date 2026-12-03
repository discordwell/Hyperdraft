// The act skeleton. Only Act 1 exists, and the run is won by closing its boss
// (rule 102 applies to the last act in content).
//
// PROVISIONAL: the cold open (one of the story's three variants), the
// midpoint, the boss (the default variant only, no flag variants yet), the
// two later elites and the street lead are placeholders from
// cases/provisional.ts so a whole run plays in text. Unit: noir content (U6).

import type { ActDef } from "@yard/core";
import { FULTON_STREET, RAGMAN_LOFT } from "./cases/provisional.ts";
import { A1_1, A1_10, A1_11, A1_6, A1_7, A1_9, A1_MIDPOINT, STREET } from "./leads.ts";

export const acts: readonly [ActDef, ...ActDef[]] = [
  {
    act: 1,
    name: "The Pruitt Girl",
    coldOpens: [FULTON_STREET],
    boss: { variants: [], fallback: RAGMAN_LOFT },
    midpoint: A1_MIDPOINT,
    // Early, late, then the Hard-only elite (rules 121, 132).
    elites: [A1_9, A1_10, A1_11],
    pool: [A1_1, A1_6, A1_7],
    street: [STREET],
  },
];
