// The words of the limit as cards and foes say them; limit.ts is what they do.

import type { Op } from "../../../packages/core/src/index.ts";

/** On a card: `owe`, `again`, `onlyEmpty`, `later` (it does nothing this turn, and both next turn). In a foe's move: the rest. */
export type LimitWord = "owe" | "again" | "onlyEmpty" | "later" | "eats" | "owes" | "letters" | "around" | "rises" | "gone" | "warmsFirst" | "warmsLast" | "warms" | "reads" | "takes" | "links";
export const limit = (ev: LimitWord, n: number): Op => ({ op: "mech", id: "limit", ev, n });
