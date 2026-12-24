// The dare on a clean break (2026-12-22, the Beast's cards round, Part 2b: Don't Flinch): the next door shuts with no
// panic in the cage. It is taken, judged, forfeited and owed as every dare is (index.ts); what is its own is here: what
// wins it, and its words. Its card says `betClean`.

import type { TurnMark } from "../types.ts";

/** Whether a door wins it: one that shut with no panic in the cage, on however many heads. */
export const cleanDoor = (mark: TurnMark): boolean => mark.kind === "door" && (mark.panic ?? 0) === 0;

/** What the next door must do, as every place that names the dare says it. */
export const SHUTS_CLEAN = "shuts on a calm cage";
export const CLEAN_DOOR = `the next door ${SHUTS_CLEAN}`;
