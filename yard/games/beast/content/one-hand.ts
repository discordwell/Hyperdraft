// The two rooms one hand long and what each pays (2026-12-22; mechanics/cage/one-hand.ts). About half of the Unknown
// rooms are one of them (content/map.ts `PLAN.some`), each met once a run, in whichever act it comes. Every act has a
// room of each, with its own things: Feeding Time asks how many he dares, Lost Property asks which.

import type { CaseId, EnemyId } from "../../../packages/core/src/index.ts";
import type { CaseData, OneHand } from "../mechanics/types.ts";

export type OneHandRoom = "feeding" | "lost";

/** What a thing's purse and the first rung hold: a common card's price at Nan's hatch. */
const PURSE = 10;

/** Four asleep, each harder than the one before it: every one more he shuts in pays another thing. */
const FEEDING: OneHand = {
  rungs: [
    { at: 1, pays: { pays: "money", n: PURSE } },
    { at: 2, pays: { pays: "page" } },
    { at: 3, pays: { pays: "off" } },
    { at: 4, pays: { pays: "trophy", of: 2 } },
  ],
};

/** Three asleep on what they found: a purse under the first, a trophy under each of the other two. */
const lost = (on: readonly EnemyId[]): OneHand => ({ rungs: on.map((at, i) => ({ at, pays: i === 0 ? { pays: "money", n: PURSE } : { pays: "trophy", of: 1 } })) });

/** A one-hand room's cage data. In Feeding Time only nerve and push count; in Lost Property the two big ones keep the question they ask anywhere, and what sleeps on the purse asks none. */
export const oneHandData = (room: OneHandRoom, things: readonly EnemyId[]): Pick<CaseData, "oneHand" | "plain"> =>
  room === "feeding" ? { oneHand: FEEDING, plain: things } : { oneHand: lost(things), plain: things.slice(0, 1) };

/** Both rooms by their cases, one an act (core `MapRules.some`). */
export const roomsOf = (pieces: readonly { readonly id: CaseId; readonly oneHand?: OneHandRoom }[]): readonly (readonly CaseId[])[] =>
  (["feeding", "lost"] as const).map((room) => pieces.filter((p) => p.oneHand === room).map((p) => p.id));
