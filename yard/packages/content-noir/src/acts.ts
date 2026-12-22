// The run's three acts (run-whole.md): the run is won by closing the last act's boss case (rule 102).

import type { ActDef, EndingSlot, Line } from "@yard/core";
import { act1BossDef, act1ColdOpens } from "./act1/spine.ts";
import { A1_MIDPOINT, act1EliteLeads, act1PoolLeads } from "./act1/leads.ts";
import { streetLeads } from "./act1/street.ts";
import { RAGMAN_PAYING, WORD_OUT } from "./flags.ts";
import { UNION_HALL_THE_LAST_RALLY, act2BossDef, act2ColdOpens } from "./act2/spine.ts";
import { A2_11, A2_MIDPOINT, act2EliteLeads, act2PoolLeads } from "./act2/leads.ts";
import { act2StreetLeads } from "./act2/street.ts";
import { SPECIAL_POLICE, STRIKE_BROKEN, WALT_HOME } from "./act2/flags.ts";
import { act3ColdOpens, act3Ending } from "./act3/spine.ts";
import { act3BossDef, act3Carried } from "./act3/house.ts";
import { A3_7, A3_MIDPOINT, act3EliteLeads, act3PoolLeads } from "./act3/leads.ts";
import { act3StreetLeads } from "./act3/street.ts";
import { LEAGUE_KNOWS, TENANTS_OUT } from "./act3/flags.ts";
import { CLERK, DOT, IDA } from "./act2/people.ts";

const augie = (says: string): Line => ({ who: { by: "augie" }, says });
const dot = (says: string): Line => ({ who: { by: "person", person: DOT }, says });
const ida = (says: string): Line => ({ who: { by: "person", person: IDA }, says });
/** A cutscene's picture with one choice (an empty `when` always holds) and its lines. */
const panel = (id: string, ...says: [] | [Line] | [Line, Line]): EndingSlot => [{ when: [], panel: `panel.${id}`, says }];

// Rule 186's cutscenes between the acts (story v3 7.2 and 7.3; story-v3 BUILD 5, R1 and C11): each line 12 words or
// fewer, a cutscene's lines with its act card 48 or fewer, speaker labels not counted.

/** Closing Act 1: the book and the lighter (45 words). */
const act1Closing: readonly EndingSlot[] = [
  panel("a1.book"),
  panel("a1.pages"),
  panel("a1.lighter", augie("I signed the Ragman's papers for two years and never read one.")),
  panel("a1.hill"),
];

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

/** Opening Act 3: by the books (38 words, 43 with the card). */
const act3Opening: readonly EndingSlot[] = [
  panel("a3.office"),
  panel("a3.carbon", dot("We can sue the Ashworth Trust over Ma's paper. You're the witness.")),
  panel("a3.clerk"),
  panel("a3.road"),
];

const [firstStreet, ...otherStreet] = streetLeads;

export const acts: readonly [ActDef, ...ActDef[]] = [
  {
    act: 1,
    // The owner, 2026-12-08 (BRIEF 5.17): Her Mark. Story v3 7.1 and 11: the act card before the cold open reads
    // ACT ONE · ON ACCOUNT (the Ragman's phrase for taking a child), and the title is the game's alone.
    name: "On Account",
    coldOpens: act1ColdOpens,
    boss: act1BossDef,
    midpoint: A1_MIDPOINT,
    // Early, late, then the Hard-only elite (rules 121, 132).
    elites: act1EliteLeads,
    pool: act1PoolLeads,
    street: [firstStreet.id, ...otherStreet.map((l) => l.id)],
    // Rule 185 (tune-attrition, 2026-12-05): the street hears about Augie as the act goes on.
    calendar: [{ from: 5, flag: WORD_OUT }, { from: 9, flag: RAGMAN_PAYING }],
    closing: act1Closing,
  },
  {
    act: 2,
    // Story v3 7.2 and 11: ACT TWO · BLACK WATER (C11; it was Dry Work).
    name: "Black Water",
    coldOpens: act2ColdOpens,
    opensOn: A2_11,
    boss: act2BossDef,
    midpoint: A2_MIDPOINT,
    elites: [...act2EliteLeads],
    pool: [...act2PoolLeads],
    street: [act2StreetLeads[0].id, ...act2StreetLeads.slice(1).map((l) => l.id)],
    // Act2-staged.md section 3, renamed by story v2 C7: the special police from day 5, the strike broken from day 9 (rule 185,
    // the same shape as Act 1).
    calendar: [{ from: 5, flag: SPECIAL_POLICE }, { from: 9, flag: STRIKE_BROKEN }],
    // Rule 107 (story v2 R2 and C4): day 11 is the Last Rally.
    lateCase: UNION_HALL_THE_LAST_RALLY,
    opening: act2Opening,
    closing: act2Closing,
  },
  {
    act: 3,
    name: "The Long Night",
    coldOpens: act3ColdOpens,
    opensOn: A3_7,
    boss: act3BossDef,
    midpoint: A3_MIDPOINT,
    elites: [...act3EliteLeads],
    pool: [...act3PoolLeads],
    street: [act3StreetLeads[0].id, ...act3StreetLeads.slice(1).map((l) => l.id)],
    // Act3-staged.md section 5: the League knows on day 5, the Tenants are out on day 9 (rule 185).
    calendar: [{ from: 5, flag: LEAGUE_KNOWS }, { from: 9, flag: TENANTS_OUT }],
    opening: act3Opening,
    // Run-whole.md R9: the ending, after the last boss pays nothing.
    ending: act3Ending,
    // Rule 190 (story v2 C10): Act 1's chalk goes into the kit as the act starts.
    carried: act3Carried,
  },
];
