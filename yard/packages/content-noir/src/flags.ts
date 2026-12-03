// Flags read and written by the noir cases (rules 103-105, lint 6).
// Unit: noir content (U6).

import type { FlagDef } from "@yard/core";
import { flagId } from "@yard/core";

export const LETTER_BURNED = flagId("letter_burned");
export const LETTER_FOUND = flagId("letter_found");
export const CUFFLINK = flagId("cufflink");
export const FIRE_UNANSWERED = flagId("fire_unanswered");
export const TUESDAY_TAUGHT = flagId("tuesday_taught");

export const flags: readonly FlagDef[] = [
  { id: LETTER_BURNED, meaning: "The Ashworth butler burned the Alderman's papers." },
  { id: LETTER_FOUND, meaning: "Augie has the letter Fritz Haller wanted out of the Ashworth study." },
  { id: CUFFLINK, meaning: "Augie pocketed the cufflink in the Ashworth study." },
  { id: FIRE_UNANSWERED, meaning: "Nobody answered the fire on Tar Street." },
  { id: TUESDAY_TAUGHT, meaning: "Old Tuesday taught Augie the hobo marks." },
];
