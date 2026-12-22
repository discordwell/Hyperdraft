// What time costs in a fight that has gone on too long. A leaf (eval.ts) prices health, foes and steps, and time not at
// all, so where nothing can hurt the player and a module of the game says the rest of the fight costs nothing, hitting the
// foe was worth no more than waiting: the search ended its turn with a hand of attacks, for ninety turns (2026-12-22).
//
// Past an ordinary length each turn owes the end a tenth of what still stands before it, and a leaf pays for what its
// turn fell short of that, more with every turn. A turn that brings the end nearer by itself (a slow burn) owes nothing,
// so a player who is right to wait goes on waiting. Before that length nothing here is read.

/** Turns that are an ordinary length: of the fights won in seven games, 99 of 100 had ended by turn 14. */
export const ORDINARY = 15;

/** The share of what is left that a turn past them owes: one in so many. */
const OWES = 10;
/** Turns past the ordinary after which falling short costs once more what it is worth in health. */
const GROWS = 10;
/** The most a turn can cost: a fight still open is worth more than a lost one, however long it has gone on. */
const MOST = 400;
/** Of two turns otherwise worth the same, the one that leaves less to do: what a point left weighs. */
const TIE = 0.01;

/** A fight past its ordinary length: by how many turns, and what stood before its end as the search began, in health. */
export type Clock = { readonly late: number; readonly from: number };

/** The clock of a search that begins on turn `turn`; undefined while the fight has an ordinary length. `left` is asked for only past it. */
export function clockAt(turn: number, left: () => number): Clock | undefined {
  return turn > ORDINARY ? { late: turn - ORDINARY, from: left() } : undefined;
}

/** What a leaf with `left` still before the end pays for the time. */
export function timeCost(clock: Clock, left: number): number {
  const short = Math.max(0, clock.from / OWES - (clock.from - left));
  return Math.min(MOST, (clock.late / GROWS) * short + TIE * Math.max(0, left));
}
