// The words of the limit as cards and foes say them; limit.ts is what they do.

import type { Op } from "../../../packages/core/src/index.ts";

/** On a card: `owe`, `again`, `onlyEmpty`. In a foe's move: the rest. */
export type LimitWord = "owe" | "again" | "onlyEmpty" | "eats" | "owes" | "letters" | "around" | "rises" | "gone" | "warmsFirst" | "warmsLast" | "warms";
export const limit = (ev: LimitWord, n: number): Op => ({ op: "mech", id: "limit", ev, n });
