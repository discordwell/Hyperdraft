// The dare on a clean break (2026-12-22, the Beast's cards round, Part 2b: Don't Flinch): the next door shuts with no
// panic in the cage. It is taken, judged, forfeited and owed as every dare is (index.ts); what is its own is here: what
// wins it, what it pays, and its words. Its card says `betClean` n, the prize money more for each head past the first.

import type { OpenDare, TurnMark } from "../types.ts";

/** Whether a door wins it: one that shut with no panic in the cage, on however many heads. */
export const cleanDoor = (mark: TurnMark): boolean => mark.kind === "door" && (mark.panic ?? 0) === 0;

/** What a won dare pays by the door that judged it: its prize money, and on a clean break its more for each head past the first. */
export function wonPay(d: OpenDare, marks: readonly TurnMark[]): number {
  const mark = marks[d.from];
  return d.pays + (d.clean !== undefined && mark?.kind === "door" ? d.clean.perHead * Math.max(0, mark.heads - 1) : 0);
}

/** What the next door must do, as every place that names the dare says it. */
export const SHUTS_CLEAN = "shuts with no panic in the cage";
export const CLEAN_DOOR = `the next door ${SHUTS_CLEAN}`;

/** Its pay as the card and the narration say it: "10 prize money, and 5 more for each head past the first". */
export const cleanPaySaid = (pays: number, perHead: number, money: string): string => `${pays} ${money}${perHead > 0 ? `, and ${perHead} more for each head past the first` : ""}`;
