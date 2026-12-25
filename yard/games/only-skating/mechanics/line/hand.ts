// The golden hand. The owner, 2026-12-22: "a divine golden hand reaches out and gives you a high five, okay, or that fist
// bump thing. [...] it should happen a couple times in a run or, if you're explicitly doing a super trick-heavy run, it
// happens more often." So it is earned and never timed: it answers a line of more tricks than any she has landed before in
// this run, five at the least, a finger each. More than five is a fist bump. It leaves coin, which is worth having where the
// landing ended the fight, as most of these do.
// `handFor` is the one reckoning: the Land button says it, the landing gives it.

import type { EncSim } from "../../../../packages/core/src/index.ts";
import { capitalize, emitMech, gainGold } from "../../../../packages/core/src/index.ts";
import type { LineState, LineTuning } from "../types.ts";
import { LINE, LINE_EV } from "../types.ts";
import { numberWord } from "./say.ts";
import { counts } from "./stale.ts";
import { lineTuning } from "./tuning.ts";

/** What the hand does, by the name of its moment on the stage. */
export type Greeting = "golden_five" | "fist_bump";
export type Hand = { readonly greeting: Greeting; readonly tricks: number; readonly coin: number };

/** What the hand gives for a best line of this many tricks, or null for one too short. */
export function handAt(t: LineTuning, tricks: number): Hand | null {
  const { tricks: asks, coin } = t.hand;
  return tricks < asks ? null : { greeting: tricks === asks ? "golden_five" : "fist_bump", tricks, coin };
}

/** The tricks a landing now would count for the longest line of the run: its cards that are not plain, count for something, and were in no landing before. */
export const tricksIn = (s: LineState): number => s.cards.filter((c) => !c.plain && c.kept !== true && counts(c)).length;

/** How many tricks the next one asks for: more than the longest line of the run so far, and never too few. */
export const handAsks = (t: LineTuning, s: LineState): number => Math.max(t.hand.tricks, s.longest + 1);

/** What the line would be given, landed now: nothing unless it is longer than every line she has landed in this run. */
export function handFor(es: EncSim, s: LineState): Hand | null {
  const tricks = tricksIn(s);
  return tricks > s.longest ? handAt(lineTuning(es.game), tricks) : null;
}

/** Each greeting as a person says it. */
export const GREETING: Readonly<Record<Greeting, string>> = { golden_five: "high five", fist_bump: "fist bump" };

/** "A new best line: five tricks. A high five and 20 coin." */
export const handWords = (h: Hand): string => `A new best line: ${numberWord(h.tricks)} tricks. ${capitalize(`a ${GREETING[h.greeting]}`)} and ${h.coin} coin.`;

/** The hand comes for the landing just dealt: its event, then its coin. */
export function giveHand(es: EncSim, h: Hand): void {
  emitMech(es, LINE, LINE_EV.hand, h.tricks);
  gainGold(es, h.coin);
}
