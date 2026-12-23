// A gas station: what it lays out and what that costs, and the odd things only it has.

import type { Shop } from "../../../packages/run/src/book.ts";
import type { Oddity } from "../../../packages/run/src/types.ts";
import type { RunUse } from "./verbs.ts";

export const ODD = {
  toolkit: { price: 95, does: [{ v: "upgrade", n: 2 }] },
  plating: { price: 70, does: [{ v: "healthMax", n: 8 }] },
  crate: { price: 120, does: [{ v: "artifact" }] },
  mould: { price: 85, does: [{ v: "copy", n: 1 }] },
  patching: { price: 45, does: [{ v: "heal", n: 18 }] },
} as const satisfies Record<string, Oddity<RunUse>>;

export const SHOP = {
  price: { card: { common: 40, uncommon: 60, rare: 120 }, artifact: 130, vary: 0.1, sale: 0.5 },
  shelf: { common: 2, uncommon: 3, rare: 1, build: { n: 1, odds: { uncommon: 3, rare: 1 } }, artifacts: 3, odd: 1 },
  odd: ODD,
  removal: { price: 60, more: 25 },
} as const satisfies Shop;
