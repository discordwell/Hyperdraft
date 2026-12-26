// What a fight will about cost her: it is fought some times, with dice that are not the run's, by an ordinary player.

import type { Meeting } from "../rules/fight-door.ts";
import type { Door } from "./door.ts";
import { fair, playOut } from "./players.ts";

/** Times a fight is fought for the number, and after how many it is said. */
export const DICE = 16, FIRST = 5;

/** Blood she has left after fighting it once; 0 when she is lost, or comes to no end. */
export const leftOf = (door: Door, meeting: Meeting, seed: number): number => { const s = playOut(door.known, door.start({ ...meeting, seed }), fair, seed); return s.over === "won" ? s.blood : 0; };

/**
 * What an attentive player pays, in fives: `least` in the best of these fights, `usual` in the middle one, `most` in the fourth worst of sixteen. A range and no single number, for the same deck pays very
 * differently from one time to the next: of 482 fights of first runs 93 in a hundred cost what lies between `least` and `most`, 3 more (counted, asked for so by the lead, 2026-12-26). `dies`: it
 * took all she has. Where the middle one did, 30 of a hundred were lost; where the fourth worst did, 5.
 */
export type Cost = "dies" | { readonly least: number; readonly usual: number; readonly most: number | "dies" };
export function costOf(blood: number, left: readonly number[]): Cost {
  const best = [...left].sort((a, b) => b - a);
  const paid = (share: number): number | "dies" => { const has = best[Math.floor(best.length * share)] ?? blood, n = Math.max(0, Math.round((blood - has) / 5) * 5); return has <= 0 || n >= blood ? "dies" : n; };
  const least = paid(0), usual = paid(1 / 2);
  return usual === "dies" || least === "dies" ? "dies" : { least, usual, most: paid(3 / 4) };
}
