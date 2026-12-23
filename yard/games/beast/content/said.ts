// What is said in a fight: nothing (2026-12-23, the coordinator: "NO LINE BEFORE OR AFTER A FIGHT", on the owner's "There
// are a lot of words and they just mean nothing"). The bible keeps each room's way in and way out as its reasons.
// Two are said: a room one hand long says its rule, and a boss his one line as he comes in.

import type { EnemyId, Line } from "../../../packages/core/src/index.ts";
import { HERO } from "../../../packages/core/src/index.ts";
import type { OneHandRoom } from "./one-hand.ts";

/** The rule of a room one hand long, which nothing in its picture shows before the turn ends. */
export const ONE_HAND_SAYS = "One hand, then the door shuts.";

/** A room's line over its first turn, or null; `first` is the thing at its front, whose line `says` is. */
export function saidIn(p: { readonly oneHand?: OneHandRoom; readonly says?: string }, first: EnemyId): Line | null {
  if (p.oneHand !== undefined) return { who: HERO, says: ONE_HAND_SAYS };
  return p.says === undefined ? null : { who: { by: "enemy", enemy: first }, says: p.says };
}
