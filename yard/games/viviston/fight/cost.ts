// What a fight will about cost her: it is fought some times, with dice that are not the run's, by an ordinary player.

import type { Meeting } from "../rules/fight-door.ts";
import type { Door } from "./door.ts";
import { fair, playOut } from "./players.ts";

/** Times a fight is fought for the number, and after how many it is said. */
export const DICE = 16, FIRST = 5;

/** Blood she has left after fighting it once; 0 when she is lost, or comes to no end. */
export const leftOf = (door: Door, meeting: Meeting, seed: number): number => { const s = playOut(door.known, door.start({ ...meeting, seed }), fair, seed); return s.over === "won" ? s.blood : 0; };

/** The blood it about takes, in fives; `dies` when the middle one of these fights took all she has. It is what an attentive player pays, not the best one. */
export type Cost = number | "dies";
export function costOf(blood: number, left: readonly number[]): Cost {
  const middle = [...left].sort((a, b) => b - a)[Math.floor(left.length / 2)] ?? blood;
  const cost = Math.max(0, Math.round((blood - middle) / 5) * 5);
  return middle <= 0 || cost >= blood ? "dies" : cost;
}
