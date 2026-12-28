// Act 3 of the run (run-whole.md): The Long Night. The run is won by closing its boss case (rule 102).

import type { ActDef, EndingSlot, Line } from "@yard/core";
import { DOT } from "../act2/people.ts";
import { panel } from "../panel.ts";
import { FLATFOOT } from "../act2/enemies.ts";
import { fightBosses, fightLeads, fightOpens } from "./fights/index.ts";
import { LEAGUE_KNOWS, STRAND_DOWN, TENANTS_OUT } from "./flags.ts";
import { act3BossDef, act3Carried } from "./house.ts";
import { A3_7, A3_MIDPOINT, act3EliteLeads, act3PoolLeads } from "./leads.ts";
import { act3ColdOpens, act3Ending } from "./spine.ts";
import { act3StayedLeads, act3StreetLeads } from "./street.ts";

const dot = (says: string): Line => ({ who: { by: "person", person: DOT }, says });

// Rule 186's cutscenes between the acts (story v3 7.2 and 7.3; story-v3 BUILD 5, R1 and C11): each line 12 words or
// fewer, a cutscene's lines with its act card 48 or fewer, speaker labels not counted.

/** Opening Act 3: by the books. */
const act3Opening: readonly EndingSlot[] = [
  panel("a3.office"),
  panel("a3.carbon", dot("We can sue the Ashworth Trust over Ma's paper. You're the witness.")),
  panel("a3.clerk", dot("The clerk keeps Ma's paper. You take the court papers up to Mr. Ashworth.")),
  panel("a3.road"),
];

export const act3Def: ActDef = {
  act: 3,
  // 2026-12-25: as in Act 2.
  healAfterCase: { regular: 0, hard: 0 },
  name: "The Long Night",
  coldOpens: act3ColdOpens,
  opensOn: [A3_7, ...fightOpens],
  boss: act3BossDef,
  others: { bosses: fightBosses, midpoints: fightLeads("midpoint") },
  midpoint: A3_MIDPOINT,
  elites: [...act3EliteLeads, ...fightLeads("elite")],
  pool: [...act3PoolLeads, ...act3StayedLeads.map((l) => l.id), ...fightLeads("pool")],
  street: [act3StreetLeads[0].id, ...act3StreetLeads.slice(1).map((l) => l.id)],
  // Act3-staged.md section 5: the League knows on day 5, the Tenants are out on day 9 (rule 185).
  calendar: [{ from: 5, flag: LEAGUE_KNOWS }, { from: 9, flag: TENANTS_OUT }],
  // Put a lieutenant down on your own stairs, and there is a policeman everywhere you go.
  joins: { flag: STRAND_DOWN, enemy: FLATFOOT },
  gold: { normal: { min: 16, max: 28 }, elite: { min: 34, max: 50 } },
  opening: act3Opening,
  // Run-whole.md R9: the ending, after the last boss pays nothing.
  ending: act3Ending,
  // Rule 190 (story v2 C10): Act 1's chalk goes into the kit as the act starts.
  carried: act3Carried,
};
