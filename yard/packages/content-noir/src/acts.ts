// The run's three acts (run-whole.md): the run is won by closing the last act's boss case (rule 102).

import type { ActDef, EndingSlot, Line } from "@yard/core";
import { act1BossDef, act1ColdOpens } from "./act1/spine.ts";
import { A1_MIDPOINT, act1EliteLeads, act1PoolLeads } from "./act1/leads.ts";
import { streetLeads } from "./act1/street.ts";
import { RAGMAN_PAYING, WORD_OUT } from "./flags.ts";
import { act2BossDef, act2ColdOpens } from "./act2/spine.ts";
import { A2_MIDPOINT, act2EliteLeads, act2PoolLeads } from "./act2/leads.ts";
import { act2StreetLeads } from "./act2/street.ts";
import { COYLE_ASKING, DUNNE_PAYING } from "./act2/flags.ts";
import { act3BossDef, act3ColdOpens, act3Ending } from "./act3/spine.ts";
import { A3_MIDPOINT, act3EliteLeads, act3PoolLeads } from "./act3/leads.ts";
import { act3StreetLeads } from "./act3/street.ts";
import { LEAGUE_KNOWS, TENANTS_OUT } from "./act3/flags.ts";
import { CLERK, DOT } from "./act2/people.ts";

const augie = (says: string): Line => ({ who: { by: "augie" }, says });
const dot = (says: string): Line => ({ who: { by: "person", person: DOT }, says });
/** A cutscene's picture with one choice (an empty `when` always holds) and its lines. */
const panel = (id: string, ...says: [] | [Line] | [Line, Line]): EndingSlot => [{ when: [], panel: `panel.${id}`, says }];

// Rule 186's cutscenes between the acts (story v3 7.2 and 7.3; story-v3 BUILD 5, R1 and C11): each line 12 words or
// fewer, a cutscene's lines with its act card 48 or fewer, speaker labels not counted.

/** Closing Act 1: the book and the lighter (45 words). */
const act1Closing: readonly EndingSlot[] = [
  panel("a1.book", augie("Ten years of names. Some marked for the Hill. Hers, too.")),
  panel("a1.pages", augie("A. Sloane, every row. Past them, marks that hurt to look at.")),
  panel("a1.lighter", augie("I'd witnessed two years of them and never read one.")),
  panel("a1.hill", augie("Up on the Hill, a man in gray gloves felt it burn.")),
];

/** Opening Act 2: Number Nine (35 words, 39 with the card). */
const act2Opening: readonly EndingSlot[] = [
  panel("a2.home", augie("Dot went home. Ida wouldn't have her carbon back in the house.")),
  panel("a2.office", dot("You know the Ragman's paper, mister. Hale's miners owe on it.")),
  panel("a2.pithead", augie("Number Nine killed Tom Pruitt in '21. It fell again at dawn.")),
];

/** Closing Act 2: the mayor goes under (33 words). `panel.a2.dawn_walt` with *walt_home* comes with C4. */
const act2Closing: readonly EndingSlot[] = [
  panel("a2.under", augie("Hale went under like a man going home. He never came up.")),
  panel("a2.dawn", augie("The men came up at dawn. Most of them.")),
  panel("ledger", augie("Gorski had City Hall by midnight. The Trust still had its paper.")),
];

/** Opening Act 3: by the books (38 words, 43 with the card). */
const act3Opening: readonly EndingSlot[] = [
  panel("a3.office", dot("You burned it? That was evidence. There's a whole legal system.")),
  panel("a3.carbon", dot("Ma's carbon. Your name under her mark. That's a case.")),
  panel("a3.clerk", { who: { by: "person", person: CLERK }, says: "Plaintiff's name?" }, dot("Dorothy Pruitt. Spell it right.")),
  panel("a3.road", dot("Serve him at the League's ball. By the books, mister.")),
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
    boss: act2BossDef,
    midpoint: A2_MIDPOINT,
    elites: [...act2EliteLeads],
    pool: [...act2PoolLeads],
    street: [act2StreetLeads[0].id, ...act2StreetLeads.slice(1).map((l) => l.id)],
    // Act2-staged.md section 3: Coyle asks on day 5, Dunne pays on day 9 (rule 185, the same shape as Act 1).
    calendar: [{ from: 5, flag: COYLE_ASKING }, { from: 9, flag: DUNNE_PAYING }],
    opening: act2Opening,
    closing: act2Closing,
  },
  {
    act: 3,
    name: "The Long Night",
    coldOpens: act3ColdOpens,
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
  },
];
