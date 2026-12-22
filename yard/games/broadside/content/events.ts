// The events of unknown stops, as data. Every choice has a price and a gain, both in verbs, so both are written out
// before the choice. A fight is a price too: its gain comes when it is won. An event can always be left.

import type { Happening } from "../rules/types.ts";
import type { RunUse } from "./verbs.ts";

export const EVENTS = {
  wreck: {
    choices: [
      { id: "dive", price: [{ v: "hurt", n: 13 }], gain: [{ v: "artifact" }] },
      { id: "strip", price: [{ v: "card", id: "ballast" }], gain: [{ v: "gold", n: 60 }] },
    ],
  },
  broker: {
    choices: [
      { id: "clear", price: [{ v: "pay", n: 45 }], gain: [{ v: "remove", n: 1 }] },
      { id: "buy", price: [{ v: "pay", n: 55 }], gain: [{ v: "draft", rarity: "uncommon" }] },
      { id: "sell", price: [{ v: "hullMax", n: -5 }], gain: [{ v: "gold", n: 70 }] },
    ],
  },
  raiders: {
    choices: [
      { id: "board", price: [{ v: "fight", rank: "fight" }], gain: [{ v: "artifact" }] },
      { id: "ransom", price: [{ v: "pay", n: 25 }], gain: [{ v: "upgrade", n: 1 }] },
    ],
  },
  doctor: {
    choices: [
      { id: "mend", price: [{ v: "pay", n: 40 }], gain: [{ v: "heal", n: 22 }] },
      { id: "graft", price: [{ v: "hullMax", n: -7 }], gain: [{ v: "upgrade", n: 2 }] },
    ],
  },
  gambler: {
    choices: [
      { id: "wager", price: [{ v: "hurt", n: 11 }], gain: [{ v: "draft", rarity: "rare" }] },
      { id: "cheat", price: [{ v: "card", id: "leak" }], gain: [{ v: "copy", n: 1 }, { v: "gold", n: 40 }] },
    ],
  },
  foundry: {
    choices: [
      { id: "work", price: [{ v: "pay", n: 60 }], gain: [{ v: "upgrade", n: 2 }] },
      { id: "hire", price: [{ v: "pay", n: 40 }], gain: [{ v: "gain", id: "smith" }] },
      { id: "burn", price: [{ v: "hurt", n: 7 }], gain: [{ v: "upgrade", n: 1 }] },
    ],
  },
  shrine: {
    choices: [
      { id: "lighten", price: [{ v: "hullMax", n: -6 }], gain: [{ v: "remove", n: 2 }] },
      { id: "rob", price: [{ v: "card", id: "leak" }], gain: [{ v: "gold", n: 95 }] },
    ],
  },
  convoy: {
    acts: [2, 3],
    choices: [
      { id: "raid", price: [{ v: "fight", rank: "hard" }], gain: [{ v: "gold", n: 40 }] },
      { id: "trade", price: [{ v: "pay", n: 80 }], gain: [{ v: "artifact" }] },
    ],
  },
} as const satisfies Record<string, Happening<RunUse>>;
