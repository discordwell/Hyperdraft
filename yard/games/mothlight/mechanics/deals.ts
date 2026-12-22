// The rules of the deals (deals/; packages/core/src/deals.ts) that are more than the numbers and lists a deal's file sets.
// Each is asked where the wick already does the thing it changes, and changes nothing in a run under another deal or none.

import type { Game } from "../../../packages/core/src/index.ts";
import { playsDeal } from "../../../packages/core/src/index.ts";

/** Two Moons: every card happens twice, as under Twin Stars. */
export const everyCardTwice = (game: Game): boolean => playsDeal(game, "two-moons");

/** Nothing Overboard: how many fewer cards a turn draws, after a fight's first. The number to turn. */
export const FEWER = 2;
/** Nothing Overboard: the whole hand stays as the turn ends. */
export const handStays = (game: Game): boolean => playsDeal(game, "nothing-overboard");

/** Keep It Lit: every win gives a light, and a turn ended on energy that does not count as 1 puts out the lantern and all Flame. */
export const litByEveryWin = (game: Game): boolean => playsDeal(game, "keep-it-lit");
/** Keep It Lit: the Flame every foe starts with, 1 for each light, half of what the light gives you. Without it the deal was a gift: 12 runs of 20 won, against 6 of the same 20. */
export const lightShared = (game: Game, lit: number): number => (litByEveryWin(game) ? lit : 0);
