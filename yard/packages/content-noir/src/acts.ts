// The act skeleton. Only Act 1's sample content exists, so this is a
// provisional Act 1 that makes the whole run playable in text; the run is won
// by closing its boss (rule 102 applies to the last act in content).
// Unit: noir content (U6) replaces every id below with authored content.

import type { ActDef } from "@yard/core";
import { caseId, leadId } from "@yard/core";

export const acts: readonly [ActDef, ...ActDef[]] = [
  {
    act: 1,
    name: "The Street",
    coldOpens: [caseId("wine_cellar")],
    boss: { variants: [], fallback: caseId("a1_boss_provisional") },
    midpoint: leadId("a1_midpoint_provisional"),
    elites: [leadId("a1_9_big_sal")],
    pool: [leadId("a1_6_ninth_street"), leadId("a1_7_tar_street")],
    street: [leadId("street_provisional")],
  },
];
