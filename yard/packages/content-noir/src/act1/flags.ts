// Act 1's flags, read and written by its cases and by the later acts' (rules 103-105, lint 6).
// Unit: noir content (U6).

import type { FlagDef } from "@yard/core";
import { flagId } from "@yard/core";

export const LETTER_BURNED = flagId("letter_burned");
export const LETTER_FOUND = flagId("letter_found");
export const CUFFLINK = flagId("cufflink");
export const FIRE_UNANSWERED = flagId("fire_unanswered");
export const TUESDAY_TAUGHT = flagId("tuesday_taught");
export const MARK_COPIED = flagId("mark_copied");
export const JOE_NAMED = flagId("joe_named");
export const SORKIN_TICKETS = flagId("sorkin_tickets");
export const RAGMAN_WARNED = flagId("ragman_warned");
// Rule 185, word gets around (tune-attrition, 2026-12-05): Act 1's calendar sets these as days 5 and 9 start, and the
// ordinary cases read them to bring harder people (the maintainer's ruling 22, 2026-12-04: "a deck that waits meets
// harder people, not the same ones").
export const WORD_OUT = flagId("word_out");
export const RAGMAN_PAYING = flagId("ragman_paying");
/** Set as Big Sal's Back Office closes (story v2 C1, Her Mark 4d); an exhibit the Ball reads (C8, Act 3). */
export const SAL_PAGE = flagId("sal_page");

// An exhibit (a thing the run holds, read at the Ball) has a name beside its meaning (Her Mark 4d, item 2): the name
// is what the step it starts shows under the pointer, and the meaning a sentence said to you, which a condition reads
// as its clause ("if you have Mr. Ashworth's letter").
export const act1Flags: readonly FlagDef[] = [
  { id: LETTER_BURNED, meaning: "The butler burned the letter." },
  { id: LETTER_FOUND, name: "Mr. Ashworth's letter", meaning: "You have Mr. Ashworth's letter." },
  { id: CUFFLINK, meaning: "You took a cufflink off Mr. Ashworth's desk." },
  { id: FIRE_UNANSWERED, meaning: "Nobody answered the fire on Tar Street." },
  { id: TUESDAY_TAUGHT, meaning: "Old Tuesday taught you the chalk marks." },
  // sorkin_tickets and ragman_warned choose the Ragman's case; mark_copied and
  // joe_named are read in Act 3 (the Reading Room, the Man in the Rain).
  { id: MARK_COPIED, meaning: "You copied the chalk mark off the water tower." },
  { id: JOE_NAMED, meaning: "You know the drowned man at the morgue is Whistling Joe Mercer." },
  { id: SORKIN_TICKETS, name: "Sorkin's pawn tickets", meaning: "You went through Sorkin's pawn tickets." },
  { id: SAL_PAGE, name: "Big Sal's ledger page", meaning: "You tore Ida's page out of Big Sal's ledger." },
  // Ruling 18 (2026-12-04, the maintainer's choice, flagged for the owner): the brawl at Sorkin's warns him too.
  { id: WORD_OUT, meaning: "Word is out that you're looking for Dot. Some cases have one more in them now." },
  { id: RAGMAN_PAYING, meaning: "The Ragman's men have Dot. Some cases have one more of his men now." },
  // tune-fights (2026-12-06): the Ragman's own swaps read it now, so it is said as a condition ("if the Ragman was
  // warned"); how he was warned is Sorkin's case's to say (its rival's result, and its close when passed by fighting).
  { id: RAGMAN_WARNED, meaning: "The Ragman was warned." },
];
