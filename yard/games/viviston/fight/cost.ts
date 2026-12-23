// What a fight will about cost her: the quick player fights it some times, with dice that are not the run's.

import type { Meeting } from "../rules/fight-door.ts";
import type { Door } from "./door.ts";
import { playOut, quick } from "./players.ts";

/** Times a fight is fought for the number, and after how many it is said. */
export const DICE = 12, FIRST = 3;

/** Blood she has left after fighting it once; 0 when she is lost. */
export const leftOf = (door: Door, meeting: Meeting, seed: number): number => { const s = playOut(door.known, door.start({ ...meeting, seed }), quick, seed); return s.over === "lost" ? 0 : s.blood; };

/** The blood it about takes, in fives; `dies` when she is more often lost there than not. */
export type Cost = number | "dies";
export function costOf(blood: number, left: readonly number[]): Cost {
  const by = [...left].sort((a, b) => b - a);
  const middle = by[Math.floor((by.length - 1) / 2)] ?? blood;
  return middle <= 0 ? "dies" : Math.max(0, Math.round((blood - middle) / 5) * 5);
}
