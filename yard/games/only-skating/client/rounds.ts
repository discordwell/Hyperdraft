// A round of No Brakes (docs/yard/only-skating/round.md, "What one sees"): she plays a trick of the turn's kind for the
// second time in the turn, and rides once round all of them. How long it takes her, for all that show it or sound it.

import type { GameEvent } from "../../../packages/core/src/index.ts";

/** Ms at Normal: the first of a fight is ridden after a breath in which only the wheel is heard, and each after it is sooner home. */
export const ROUNDS = {
  breath: 250,
  ms: [1350, 1100, 800, 600, 350],
  /** As she lands them they are counted one after another, the first in so long and all in no more than `count`; then the wheel stands, and for as long nothing is heard. */
  first: 520,
  count: 1750,
  stands: 250,
} as const;

type Told = Extract<GameEvent, { readonly e: "mech" }>;
/** Whether it is the first of its fight, by the page it was played on (diary.ts `went`): the one that is told in full. */
export const firstRound = (e: Pick<Told, "n">, before: { readonly diary?: { readonly went?: boolean } } | null | undefined): boolean => e.n === 1 && before?.diary?.went !== true;
/** How long this one takes her. The first of a later turn is no slower than the second of the first. */
export const roundMs = (e: Pick<Told, "n">, first: boolean): number => ROUNDS.ms[first ? 0 : Math.min(ROUNDS.ms.length, Math.max(2, e.n)) - 1]!;
