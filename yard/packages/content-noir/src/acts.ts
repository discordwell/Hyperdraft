// The act skeleton. Only Act 1 exists, and the run is won by closing its boss
// (rule 102 applies to the last act in content).

import type { ActDef } from "@yard/core";
import { act1BossDef, act1ColdOpens } from "./act1/spine.ts";
import { A1_MIDPOINT, act1EliteLeads, act1PoolLeads } from "./act1/leads.ts";
import { streetLeads } from "./act1/street.ts";

const [firstStreet, ...otherStreet] = streetLeads;

export const acts: readonly [ActDef, ...ActDef[]] = [
  {
    act: 1,
    name: "The Pruitt Girl",
    coldOpens: act1ColdOpens,
    boss: act1BossDef,
    midpoint: A1_MIDPOINT,
    // Early, late, then the Hard-only elite (rules 121, 132).
    elites: act1EliteLeads,
    pool: act1PoolLeads,
    street: [firstStreet.id, ...otherStreet.map((l) => l.id)],
  },
];
