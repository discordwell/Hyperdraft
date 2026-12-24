// The question REGULAR and HARD turn into while a run is saved (title.tsx): a new run gives that one up, so the button asks
// in its own place, and its second press begins. What a press is, and when the question goes, is told by the times alone.

import type { Difficulty } from "../../../packages/shell/src/game.ts";
import type { GivenUp } from "../../../packages/shell/src/session/past.ts";
import { DIFFICULTY_NAME } from "../../../packages/shell/src/session/past.ts";

/** `since`: when the question came to stand on the page. `away`: since when the pointer is elsewhere, null while it is on the button. `reads`: how long the question stands then. */
export type Asked = { readonly on: Difficulty; readonly since: number; readonly away: number | null; readonly reads: number };

/** A press on the question sooner than this after it stands there is the second of the one that brought it: a double click is that quick, and nobody has read it yet. */
export const SLIP_MS = 500;
/** How long it stands with the pointer elsewhere, ms. A finger is elsewhere as soon as it has pressed: there it stands until it is read. */
export const READS_MS = { mouse: 4000, touch: 8000 } as const;

/** What a press on REGULAR or HARD comes to. */
export const comesTo = (asked: Asked | null, on: Difficulty, saved: boolean, at: number): "asks" | "begins" | "slips" =>
  !saved ? "begins" : asked?.on !== on ? "asks" : at - asked.since < SLIP_MS ? "slips" : "begins";

/** Whether nobody has come back to it. */
export const lapsed = (asked: Asked, now: number): boolean => asked.away !== null && now - asked.away >= asked.reads;

/** What a new run gives up, in few words: the saved run, and what that does to her wins in a row. */
export function givesUpWords(run: GivenUp): string {
  const on = DIFFICULTY_NAME[run.difficulty];
  const row = run.ends >= 2 ? `, and your ${run.ends} wins in a row on ${on}` : run.ends === 1 ? `. That counts as a loss on ${on}` : "";
  return `Gives up your run${run.where === null ? "" : ` ${run.where}`}${row}.`;
}
