// The golden hand. The owner, 2026-12-22: "a divine golden hand reaches out and gives you a high five, okay, or that fist
// bump thing. [...] it should happen a couple times in a run or, if you're explicitly doing a super trick-heavy run, it
// happens more often." So it is earned and never timed: it answers a line of more tricks than any she has landed before in
// this run, five at the least, a finger each. More than five is a fist bump. It leaves coin, which is worth having where the
// landing ended the fight, as most of these do.
// `handFor` is the one reckoning: the Land button says it, the landing gives it.

import type { EncSim } from "../../../../packages/core/src/index.ts";
import { capitalize, emitMech, gainGold } from "../../../../packages/core/src/index.ts";
import type { LineCard, LineState, LineTuning } from "../types.ts";
import { LINE, LINE_EV } from "../types.ts";
import { holds } from "./bar.ts";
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

/**
 * The tricks a landing now would count for the longest line of the run: its cards that are not plain, count for something, and were in no landing
 * before. With those, Run It Back paid 20 coin for every turn of staying (140 in ten turns), and nothing gets better by staying.
 */
export const tricksIn = (es: EncSim, s: LineState): number => longAs(es, s.cards.filter((c) => c.kept !== true));
/** How many tricks these are, that count for something. Under No Brakes each card is one, however often it has come round. */
function longAs(es: EncSim, cards: readonly LineCard[]): number {
  const all = cards.filter((c) => !c.plain && counts(c));
  return holds(es, "no_brakes") ? new Set(all.map((c) => c.uid)).size : all.length;
}

/** What the line would be given, landed now: nothing unless it is longer than every line she has landed in this run. */
export function handFor(es: EncSim, s: LineState): Hand | null {
  const tricks = tricksIn(es, s);
  return tricks > s.longest ? handAt(lineTuning(es.game), tricks) : null;
}

/**
 * The tricks of the line that stayed from a landing, where with them it would be the longest she has landed in this run and without them it isn't; else 0.
 * Regression (somebody new, 2026-12-25): Bolts had kept one, the line was the longest she had had, and nothing said why no coin came.
 */
export function stayedShort(es: EncSim, s: LineState): number {
  const all = longAs(es, s.cards);
  return handFor(es, s) !== null || all <= s.longest || handAt(lineTuning(es.game), all) === null ? 0 : all - tricksIn(es, s);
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
