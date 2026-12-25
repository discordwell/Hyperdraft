// Act 2 of the run (run-whole.md): Black Water.

import type { ActDef, EndingSlot, LeadId, Line } from "@yard/core";
import { panel } from "../panel.ts";
import { fightBosses, fightLeads } from "./fights/index.ts";
import { BOTH_SIDES } from "./fights/both-sides.ts";
import { A2_26 } from "./fights/night-exchange.ts";
import { A2_25 } from "./fights/on-the-book.ts";
import { SPECIAL_POLICE, STRIKE_BROKEN, WALT_HOME } from "./flags.ts";
import { A2_11, A2_MIDPOINT, act2EliteLeads, act2PoolLeads } from "./leads.ts";
import { DOT, IDA } from "./people.ts";
import { UNION_HALL_THE_LAST_RALLY, act2BossDef, act2ColdOpens } from "./spine.ts";
import { act2StayedLeads, act2StreetLeads } from "./street.ts";

const dot = (says: string): Line => ({ who: { by: "person", person: DOT }, says });
const ida = (says: string): Line => ({ who: { by: "person", person: IDA }, says });

// Rule 186's cutscenes between the acts (story v3 7.2 and 7.3; story-v3 BUILD 5, R1 and C11): each line 12 words or
// fewer, a cutscene's lines with its act card 48 or fewer, speaker labels not counted.

/** Opening Act 2: Number Nine (35 words, 39 with the card). */
const act2Opening: readonly EndingSlot[] = [
  // BUILD-WORDS W2 (2026-12-09): Ida's words as Augie holds the paper out to her (BUILD-WORDS C11), never Augie's.
  panel("a2.home", ida("Keep it, Mr. Sloane. I won't have it in the house.")),
  panel("a2.office", dot("Half the miners at Number Nine signed one of these, mister. They're still paying on them.")),
  panel("a2.pithead"),
];

/** Closing Act 2: the mayor goes under; at dawn the men come up, with Walt beside Nell when he came home (story v2 C4). */
const act2Closing: readonly EndingSlot[] = [
  panel("a2.under"),
  [{ when: [{ cond: "flag", flag: WALT_HOME, set: true }], panel: "panel.a2.dawn_walt", says: [] }, { when: [], panel: "panel.a2.dawn", says: [] }],
  panel("ledger"),
];

/** What day 1 can bring; whatever the run was not dealt of it stays away. */
const OPENINGS = [A2_11, A2_25, A2_26] as const;

export const act2Def: ActDef = {
  act: 2,
  // 2026-12-25 (docs/yard/four-dollars/level.md, Between the fights): a closed case heals nothing from here on, on both
  // settings: each day off is home or the books. Cases done for nothing had paid 28 health a run on Hard and 45 on Regular.
  healAfterCase: { regular: 0, hard: 0 },
  gold: { normal: { min: 14, max: 24 }, elite: { min: 30, max: 44 }, boss: { min: 90, max: 110 } },
  // Story v3 7.2 and 11: ACT TWO · BLACK WATER (C11; it was Dry Work).
  name: "Black Water",
  coldOpens: act2ColdOpens,
  opensOn: OPENINGS,
  boss: act2BossDef,
  others: { bosses: fightBosses, midpoints: fightLeads("midpoint"), lateCases: [BOTH_SIDES] },
  midpoint: A2_MIDPOINT,
  elites: [...act2EliteLeads, ...fightLeads("elite")],
  pool: [...act2PoolLeads, ...act2StayedLeads.map((l) => l.id), ...fightLeads("pool")].filter((l) => !(OPENINGS as readonly LeadId[]).includes(l)),
  street: [act2StreetLeads[0].id, ...act2StreetLeads.slice(1).map((l) => l.id)],
  // Act2-staged.md section 3, renamed by story v2 C7: the special police from day 5, the strike broken from day 9 (rule 185,
  // the same shape as Act 1).
  calendar: [{ from: 5, flag: SPECIAL_POLICE }, { from: 9, flag: STRIKE_BROKEN }],
  // Rule 107 (story v2 R2 and C4): day 11 is the Last Rally.
  lateCase: UNION_HALL_THE_LAST_RALLY,
  opening: act2Opening,
  closing: act2Closing,
};
