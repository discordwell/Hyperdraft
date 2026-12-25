// The rooms one hand long and what each pays (2026-12-22; mechanics/cage/one-hand.ts). About two in three of the Unknown
// rooms are one of them (content/map.ts `PLAN.some`), each met at most once an act. Every act has a room of the first two,
// with its own things: Feeding Time asks how many he dares, Lost Property asks which. Room for One More is one-more.ts's, the
// lifts are lift.ts's and the Copy Room is copy-room.ts's.

import type { ActNo, CaseId, EnemyId } from "../../../packages/core/src/index.ts";
import type { CaseData, OneHand, RungPay } from "../mechanics/types.ts";
import { copyRoom } from "./copy-room.ts";
import { GOODS_LIFT, SERVICE_LIFT } from "./lift.ts";
import { ONE_MORE } from "./one-more.ts";

export type OneHandRoom = "feeding" | "lost" | "more" | "lift" | "copies";

/** What a thing's purse and the first rung hold: a common card's price in the Shop. */
const PURSE = 10;

/**
 * Four asleep, each harder than the one before it: every one more he shuts in pays another thing. Ten bars stand already,
 * the push of the first two and some: without them nobody had three in, in 19 rooms played (2026-12-22). Counted over 48
 * dealt hands an act, a careful player shuts in one, two, three and all four in 94, 67, 38 and 10 of a hundred in Act 1
 * and 88, 44, 15 and 8 in Act 3.
 */
const FEEDING: OneHand = {
  bars: 10,
  rungs: [
    { at: 1, pays: { pays: "money", n: PURSE } },
    { at: 2, pays: { pays: "page" } },
    { at: 3, pays: { pays: "off" } },
    { at: 4, pays: { pays: "trophy", of: 2 } },
  ],
};

/**
 * Act 1's four, 13 of push together since 2026-12-24 where it was 15: the bars that stand hold the first two and some, as in the Yard. The one at the
 * front dreams badly, as the Canteen's does: a player's hand had 7 Fright at most where it took 8, and paid 3 health for trying (2026-12-25).
 */
const DINNER: OneHand = { ...FEEDING, bars: 8, dreams: 3 };

/**
 * The Canteen, Act 2's. Its smallest asks 9 Fright, and one careful hand in seven had not so much and left with nothing, so
 * it comes in with 2 on it. At the back is the one that takes most to frighten and pushes hardest: with seven bars up, all four in
 * one cage is the daring player's step. Counted on 40 dealt hands of real Hard runs (2026-12-24), of every way to play them: one,
 * two, three and four can be had in 98, 68, 30 and 10 of a hundred behind a door that shuts by itself, and in 98, 78, 53 and 30 by
 * one who holds the door for up to 15 health. With the people who slept there before it was 98, 68, 30 and 5, and 98, 75, 55 and 18.
 */
const CANTEEN: OneHand = { ...FEEDING, bars: 7, dreams: 2 };

/** Four Bowls, Act 3's: the door at the front dreams badly, so one hand in Hard's Yard, where they all have more nerve, still has two in as often as one (2026-12-24). */
const BOWLS: OneHand = { ...FEEDING, dreams: 8 };

/**
 * Three asleep on what they found, each on another prize, and the trophy under the one that takes the best hand. With a
 * trophy under both big ones SCP-650 gave its own to 12 of 20 boards of real runs for no health at all,
 * which is a gift (counted 2026-12-22).
 */
const LOST: readonly RungPay[] = [{ pays: "money", n: PURSE }, { pays: "off" }, { pays: "trophy", of: 1 }];
/** The bars that stand there hold what sleeps on the purse, on Hard too, and no more: Act 2's is a gull, which pushes 5, and Act 3's a piece of aircraft, which pushes 6. */
const lost = (on: readonly EnemyId[], act: ActNo): OneHand => ({ bars: { 1: 4, 2: 6, 3: 7 }[act as 1 | 2 | 3], rungs: LOST.map((pays, i) => ({ at: on[i]!, pays })) });

/** Each kind's cage data, by its things. In Lost Property the two big ones keep the question they ask anywhere, and what sleeps on the purse asks none, and in the Yard none of them does: a parked truck would lean on the bars in its sleep, and the dog would fetch (2026-12-24). In the Copy Room the Wrong Copy alone keeps its own; in the others only nerve and push count. */
const ROOMS: Readonly<Record<OneHandRoom, (things: readonly EnemyId[], act: ActNo) => Pick<CaseData, "oneHand" | "plain">>> = {
  feeding: (things, act) => ({ oneHand: act === 1 ? DINNER : act === 2 ? CANTEEN : BOWLS, plain: things }),
  lost: (things, act) => ({ oneHand: lost(things, act), plain: act === 3 ? things : things.slice(0, 1) }),
  more: (things) => ({ oneHand: ONE_MORE, plain: things }),
  copies: (things) => ({ oneHand: copyRoom(things), plain: things.slice(0, 2) }),
  lift: (things, act) => ({ oneHand: act === 1 ? SERVICE_LIFT : GOODS_LIFT, plain: things }),
};

export const oneHandData = (room: OneHandRoom, things: readonly EnemyId[], act: ActNo): Pick<CaseData, "oneHand" | "plain"> => ROOMS[room](things, act);

/** Each kind's rooms by their cases, one an act at most (core `MapRules.some`). */
export const roomsOf = (pieces: readonly { readonly id: CaseId; readonly oneHand?: OneHandRoom }[]): readonly (readonly CaseId[])[] =>
  (Object.keys(ROOMS) as OneHandRoom[]).map((room) => pieces.filter((p) => p.oneHand === room).map((p) => p.id));
