// The two rooms one hand long and what each pays (2026-12-22; mechanics/cage/one-hand.ts). About half of the Unknown
// rooms are one of them (content/map.ts `PLAN.some`), each met at most once an act. Every act has a
// room of each, with its own things: Feeding Time asks how many he dares, Lost Property asks which.

import type { CaseId, EnemyId } from "../../../packages/core/src/index.ts";
import type { CaseData, OneHand, RungPay } from "../mechanics/types.ts";

export type OneHandRoom = "feeding" | "lost";

/** What a thing's purse and the first rung hold: a common card's price at Nan's hatch. */
const PURSE = 10;

/**
 * Four asleep, each harder than the one before it: every one more he shuts in pays another thing. Ten bars stand already,
 * the push of the first two and some: without them nobody had three in, in 19 rooms played (2026-12-22). Counted over 48
 * dealt hands an act, a careful player shuts in one, two, three and all four in 94, 67, 38 and 10 of a hundred in Act 1,
 * 77, 54, 31 and 15 in Act 2 and 88, 44, 15 and 8 in Act 3.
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
 * Three asleep on what they found, each on another prize, and the trophy under the one that takes the best hand. With a
 * trophy under both big ones the Thing in the Wall gave its own to 12 of 20 boards of real runs for no health at all,
 * which is a gift (counted 2026-12-22).
 */
const LOST: readonly RungPay[] = [{ pays: "money", n: PURSE }, { pays: "off" }, { pays: "trophy", of: 1 }];
/** The bars that stand there hold what sleeps on the purse, and no more. */
const lost = (on: readonly EnemyId[]): OneHand => ({ bars: 4, rungs: LOST.map((pays, i) => ({ at: on[i]!, pays })) });

/** A one-hand room's cage data. In Feeding Time only nerve and push count; in Lost Property the two big ones keep the question they ask anywhere, and what sleeps on the purse asks none. */
export const oneHandData = (room: OneHandRoom, things: readonly EnemyId[]): Pick<CaseData, "oneHand" | "plain"> =>
  room === "feeding" ? { oneHand: FEEDING, plain: things } : { oneHand: lost(things), plain: things.slice(0, 1) };

/** Both rooms by their cases, one an act (core `MapRules.some`). */
export const roomsOf = (pieces: readonly { readonly id: CaseId; readonly oneHand?: OneHandRoom }[]): readonly (readonly CaseId[])[] =>
  (["feeding", "lost"] as const).map((room) => pieces.filter((p) => p.oneHand === room).map((p) => p.id));
