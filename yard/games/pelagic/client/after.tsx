// What END TURN leaves of Maren and of the hunter, in a sentence behind the numbers on their bars (the owner, 2026-12-21:
// "these sorts of games are better when they give precise combat calculations"), read off the engine's own run of the turn
// (turn.tsx `afterOf`). What it does to everyone else is in board/said.ts.
// Where she falls in the hunt's turn the run ends there: only the turn's end is said, and her fall.

import type { After } from "./shape.tsx";

/** Whether the run ends in the hunt's turn: only the turn's end is drawn then (the hunt's turn after her fall never comes). */
export const falls = (a: After): boolean => a.hp === 0;

/** What may differ from what the marks say, in words, or null: a dark strike. */
export const doubtLine = (a: After): string | null => (a.hidden ? "A dark strike comes too: it may take more." : null);

/** What this turn takes of the hunter's health in words, for its plate's tooltip, its Sting's part (`sting`) said first; null where it takes nothing. */
export function foeLine(a: After, uid: number, sting: number): string | null {
  const f = a.foes[uid];
  if (f === undefined || (falls(a) && f.dies !== "end")) return null;
  const first = sting > 0 && f.dies !== "end" ? `Its Sting takes ${sting}, and this` : "This";
  if (f.dies !== null) return `${first} turn sinks it.`;
  return f.loses === 0 ? null : `${first} turn leaves ${f.hp}.`;
}

/** Maren's numbers in words, for her plate's tooltip. */
export function heroLine(a: After): string {
  const doubt = doubtLine(a);
  if (falls(a)) return `If you end the turn now, the hunt's strikes take the last of your health.${doubt === null ? "" : ` ${doubt}`}`;
  return `This turn leaves ${a.hp}.${doubt === null ? "" : ` ${doubt}`}`;
}

/** A tooltip's line with the forecast's sentence after it, where there is one. */
export const withLine = (line: string, more: string | null): string => (more === null ? line : line === "" ? more : `${line} ${more}`);
