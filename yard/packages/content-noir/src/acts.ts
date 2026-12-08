// The run's three acts (run-whole.md): the run is won by closing the last act's boss case (rule 102).

import type { ActDef } from "@yard/core";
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
  },
  {
    act: 2,
    name: "Dry Work",
    coldOpens: act2ColdOpens,
    boss: act2BossDef,
    midpoint: A2_MIDPOINT,
    elites: [...act2EliteLeads],
    pool: [...act2PoolLeads],
    street: [act2StreetLeads[0].id, ...act2StreetLeads.slice(1).map((l) => l.id)],
    // Act2-staged.md section 3: Coyle asks on day 5, Dunne pays on day 9 (rule 185, the same shape as Act 1).
    calendar: [{ from: 5, flag: COYLE_ASKING }, { from: 9, flag: DUNNE_PAYING }],
    // Run-whole.md R8 (2026-12-06): Fenn's dying line, Act 1's twist, moved off the won screen to Act 2's card.
    card: { line: "That book ain't worth what they paid. Somebody up the Hill wants it back bad." },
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
    // Run-whole.md R8 (2026-12-06): Act 2's twist in one line.
    card: { line: "Dot has walked up the Hill to sell the book back." },
    // Run-whole.md R9: the ending, after the last boss pays nothing.
    ending: act3Ending,
  },
];
