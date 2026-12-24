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

/** All to Ash: every card you play burns, as under Burn the Boats, but costs what it says. */
export const everyCardBurns = (game: Game): boolean => playsDeal(game, "all-to-ash");
/** All to Ash: how many more cards each turn draws. The number to turn. */
export const MORE = 2;
/** All to Ash: how many cards of a win's go in the deck. With one, half of a test player's runs were out of cards at the first beacon (2026-12-23). */
export const PICKS = 2;

/** Stolen Light: the Flame every foe but a beacon's starts with, which is yours when it falls, with all it has gained since. The number to turn. */
export const THEIRS = 2;
/**
 * Stolen Light: the Flame a win leaves for the next fight. It was whatever the last foe had, and that paid for leaving one
 * alive while its Flame grew (2026-12-24): it is the same on every turn.
 */
export const CARRIED = 3;
export const lightIsTaken = (game: Game): boolean => playsDeal(game, "stolen-light");

/** Keep It Lit: every win gives a light, and a turn ended on energy that does not count as 1 puts out the lantern and all Flame. */
export const litByEveryWin = (game: Game): boolean => playsDeal(game, "keep-it-lit");
