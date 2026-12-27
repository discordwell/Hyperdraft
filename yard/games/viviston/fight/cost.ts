// What a fight will about cost her: it is fought some times, with dice that are not the run's, by an ordinary player.

import type { Meeting } from "../rules/fight-door.ts";
import type { Door } from "./door.ts";
import { fair, playOut } from "./players.ts";

/** Times a fight is fought for the number, and after how many it is said. */
export const DICE = 16, FIRST = 5;

/** Blood she has left after fighting it once; 0 when she is lost, or comes to no end. */
export const leftOf = (door: Door, meeting: Meeting, seed: number): number => { const s = playOut(door.known, door.start({ ...meeting, seed }), fair, seed); return s.over === "won" ? s.blood : 0; };

/**
 * What an attentive player pays, in fives: `least` in the best of these fights, `usual` in the fourth best of sixteen, `most` in the middle one. Whoever fights them here is weaker than anybody who plays: held
 * against 1120 fights of 90 first runs on Regular (2026-12-27), a fight went as the fifth best of sixteen on the middle, and 89 in a hundred cost no more than `most`. A range and no single number, for
 * the same deck pays very differently from one time to the next. `dies`: it took all she has. Said of the whole fight where the fourth best did: then every second one was lost, 27 of 53.
 * It was said where the middle one did, or the fourth worst: that was half of all fights after the first act, 321, of which 41 were lost, and two of four new players believed it less each time.
 */
export type Cost = "dies" | { readonly least: number; readonly usual: number; readonly most: number | "dies" };
export function costOf(blood: number, left: readonly number[]): Cost {
  const best = [...left].sort((a, b) => b - a);
  const paid = (share: number): number | "dies" => { const has = best[Math.floor(best.length * share)] ?? blood, n = Math.max(0, Math.round((blood - has) / 5) * 5); return has <= 0 || n >= blood ? "dies" : n; };
  const least = paid(0), usual = paid(3 / 16);
  return usual === "dies" || least === "dies" ? "dies" : { least, usual, most: paid(1 / 2) };
}
