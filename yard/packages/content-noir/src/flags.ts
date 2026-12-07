// Flags read and written by the noir cases (rules 103-105, lint 6).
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

export const flags: readonly FlagDef[] = [
  { id: LETTER_BURNED, meaning: "The Ashworth butler burned the Alderman's papers." },
  { id: LETTER_FOUND, meaning: "Augie has the letter Fritz Haller wanted out of the Ashworth study." },
  { id: CUFFLINK, meaning: "Augie pocketed the cufflink in the Ashworth study." },
  { id: FIRE_UNANSWERED, meaning: "Nobody answered the fire on Tar Street." },
  { id: TUESDAY_TAUGHT, meaning: "Old Tuesday taught Augie the hobo marks." },
  // sorkin_tickets and ragman_warned choose the Ragman's case; mark_copied and
  // joe_named are read in Act 3 (the Reading Room, the Man in the Rain).
  { id: MARK_COPIED, meaning: "Augie copied the chalk mark off the Kessler yards water tower." },
  { id: JOE_NAMED, meaning: "The floater in Doc Hennessy's morgue has a name: Whistling Joe Mercer." },
  { id: SORKIN_TICKETS, meaning: "Augie read Abe Sorkin's pawn tickets." },
  // Ruling 18 (2026-12-04, the maintainer's choice, flagged for the owner): the brawl at Sorkin's warns him too.
  { id: WORD_OUT, meaning: "Word is out that a precinct man is asking after the Pruitt girl, and harder men are turning up." },
  { id: RAGMAN_PAYING, meaning: "The Ragman is paying for Augie Sloane's teeth, and every hard case on the waterfront wants the money." },
  // tune-fights (2026-12-06): the Ragman's own swaps read it now, so it is said as a condition ("if the Ragman was
  // warned"); how he was warned is Sorkin's case's to say (its rival's result, and its close when passed by fighting).
  { id: RAGMAN_WARNED, meaning: "The Ragman was warned." },
];
