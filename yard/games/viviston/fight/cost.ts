// What a fight will about cost her: it is fought some times, with dice that are not the run's, by an ordinary player.

import type { Meeting } from "../rules/fight-door.ts";
import type { Door } from "./door.ts";
import { fair, playOut } from "./players.ts";

/** Times a fight is fought for the number, and after how many it is said. */
export const DICE = 16, FIRST = 5;

/** Blood she has left after fighting it once; 0 when she is lost, or comes to no end. */
export const leftOf = (door: Door, meeting: Meeting, seed: number): number => { const s = playOut(door.known, door.start({ ...meeting, seed }), fair, seed); return s.over === "won" ? s.blood : 0; };

/**
 * What an attentive player pays, not the best one, in fives: `about` in the middle one of these fights, and `bad` in the
 * fourth worst of sixteen, where that is ten or more above it. `dies`: it took all she has.
 */
export type Cost = "dies" | { readonly about: number; readonly bad: number | "dies" | null };
export function costOf(blood: number, left: readonly number[]): Cost {
  const best = [...left].sort((a, b) => b - a);
  const paid = (share: number): number | "dies" => { const has = best[Math.floor(best.length * share)] ?? blood, n = Math.max(0, Math.round((blood - has) / 5) * 5); return has <= 0 || n >= blood ? "dies" : n; };
  const about = paid(1 / 2), bad = paid(3 / 4);
  return about === "dies" ? "dies" : { about, bad: bad === "dies" || bad - about >= 10 ? bad : null };
}
