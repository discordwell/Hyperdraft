// Act 1 of the run (run-whole.md): On Account.

import type { ActDef, EndingSlot, Line } from "@yard/core";
import { panel } from "../panel.ts";
import { RAGMAN_PAYING, WORD_OUT } from "./flags.ts";
import { A1_MIDPOINT, act1EliteLeads, act1PoolLeads } from "./leads.ts";
import { fightBosses, fightLeads, fightOpens } from "./fights/index.ts";
import { act1BossDef, act1ColdOpens } from "./spine.ts";
import { streetLeads } from "./street.ts";

const augie = (says: string): Line => ({ who: { by: "augie" }, says });

// Rule 186's cutscenes between the acts (story v3 7.2 and 7.3; story-v3 BUILD 5, R1 and C11): each line 12 words or
// fewer, a cutscene's lines with its act card 48 or fewer, speaker labels not counted.

/** Closing Act 1: the book and the lighter (45 words). */
const act1Closing: readonly EndingSlot[] = [
  panel("a1.book"),
  panel("a1.pages"),
  panel("a1.lighter", augie("I signed the Ragman's papers for two years and never read one.")),
  panel("a1.hill"),
];

const [firstStreet, ...otherStreet] = streetLeads;

export const act1Def: ActDef = {
  act: 1,
  // The owner, 2026-12-08 (BRIEF 5.17): Her Mark. Story v3 7.1 and 11: the act card before the cold open reads
  // ACT ONE · ON ACCOUNT (the Ragman's phrase for taking a child), and the title is the game's alone.
  name: "On Account",
  coldOpens: [...act1ColdOpens, ...fightOpens],
  boss: act1BossDef,
  midpoint: A1_MIDPOINT,
  others: { bosses: fightBosses, midpoints: fightLeads("midpoint") },
  elites: [...act1EliteLeads, ...fightLeads("elite")],
  pool: [...act1PoolLeads, ...fightLeads("pool")],
  street: [firstStreet.id, ...otherStreet.map((l) => l.id)],
  // Rule 185 (tune-attrition, 2026-12-05): the street hears about Augie as the act goes on.
  calendar: [{ from: 5, flag: WORD_OUT }, { from: 9, flag: RAGMAN_PAYING }],
  closing: act1Closing,
};
