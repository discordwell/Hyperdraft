// What a fight will about cost her: the quick player fights it some times, with dice that are not the run's.

import type { Meeting } from "../rules/fight-door.ts";
import type { Door } from "./door.ts";
import { playOut, quick } from "./players.ts";

/** Times a fight is fought for the number, and after how many it is said. */
export const DICE = 12, FIRST = 3;

/** Blood she has left after fighting it once; 0 when she is lost. */
export const leftOf = (door: Door, meeting: Meeting, seed: number): number => { const s = playOut(door.known, door.start({ ...meeting, seed }), quick, seed); return s.over === "lost" ? 0 : s.blood; };

/**
 * The blood it about takes, in fives; `dies` when more than half of these fights were her end. The quick player pays more
 * than one who plays well, above all in acts 2 and 3. So what is said is not the middle one of its fights, but the one that
 * only a quarter went better than: that is what the strong player pays, to a point on the mean, and within 5 blood in nearly
 * nine fights of ten (players/foretold.ts, over 1200 of them).
 */
export type Cost = number | "dies";
export function costOf(blood: number, left: readonly number[]): Cost {
  const by = [...left].sort((a, b) => b - a);
  if (by.filter((n) => n <= 0).length > by.length / 2) return "dies";
  return Math.max(0, Math.round((blood - (by[Math.floor(by.length / 4)] ?? blood)) / 5) * 5);
}
