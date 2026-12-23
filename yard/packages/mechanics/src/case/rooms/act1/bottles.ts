// A Truck Off Pier Nine (fights.md 6): it was hauling more than bread. What you spend that no step takes fishes a bottle of
// rye out of the harbour, until the truck has no more of them; and the water is higher every turn you stay for them.

import type { EncSim } from "@yard/core";
import { emitMech, gainGold } from "@yard/core";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** What a bottle fetches, and how many the truck had. */
type Data = { readonly pays: number; readonly bottles: number };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

type Fished = { readonly out: number };
const left = (es: EncSim, s: Fished | null): number => dataOf(es).bottles - (s?.out ?? 0);

export const bottlesRule: RoomRule<Fished | null> = {
  id: "the_bottles",
  wasted: (es, s, n) => {
    const got = Math.min(n, left(es, s));
    if (got <= 0) return;
    keep(es, { out: (s?.out ?? 0) + got });
    emitMech(es, "case", "bottles", got, () => (got === 1 ? "You fish a bottle out of the water." : `You fish ${got} bottles out of the water.`));
    gainGold(es, got * dataOf(es).pays);
  },
  observe: (es, s) => ({ left: { n: left(es, s), of: dataOf(es).bottles }, ...(left(es, s) === 0 ? { short: "That was the last bottle", sign: { off: true } } : {}) }),
  narrate: (now) => [`Bottles still in the water: ${(now as { readonly left: { readonly n: number } }).left.n}.`],
};
