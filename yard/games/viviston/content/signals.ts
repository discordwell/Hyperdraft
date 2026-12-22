// Stand-in signals: a short story each, with a choice.

import type { Signal } from "../rules/types.ts";
import type { RunUse } from "./verbs.ts";

export const SIGNALS = {
  drifter: { choices: [{ id: "board", price: [{ v: "hurt", n: 6 }], gain: [{ v: "containers", n: 3 }] }, { id: "share", price: [{ v: "pay", n: 1 }], gain: [{ v: "heal", n: 12 }] }] },
  quarantine: { choices: [{ id: "help", price: [{ v: "days", n: 1 }], gain: [{ v: "person" }] }, { id: "salvage", price: [{ v: "hurt", n: 8 }], gain: [{ v: "parts", family: "taken", rarity: "uncommon" }] }] },
  customs: { acts: [1, 2], choices: [{ id: "pay", price: [{ v: "pay", n: 2 }], gain: [{ v: "next", how: "unseen" }] }, { id: "argue", price: [{ v: "next", how: "seen" }], gain: [{ v: "containers", n: 2 }] }] },
  choir: { choices: [{ id: "listen", price: [{ v: "days", n: 1 }], gain: [{ v: "parts", family: "grown", rarity: null }] }, { id: "answer", price: [{ v: "next", how: "seen" }], gain: [{ v: "further" }] }] },
  stowed: { acts: [1, 2], choices: [{ id: "keep", price: [{ v: "pay", n: 1 }], gain: [{ v: "gain", id: "stowaway" }] }, { id: "ashore", price: [{ v: "days", n: 1 }], gain: [{ v: "heal", n: 10 }] }] },
  duel: { choices: [{ id: "accept", price: [{ v: "fight", rank: "fight" }], gain: [{ v: "parts", family: "taken", rarity: "rare" }] }, { id: "decline", price: [{ v: "pay", n: 1 }], gain: [{ v: "next", how: "rested" }] }] },
  oldship: { acts: [1, 2], choices: [{ id: "dock", price: [{ v: "days", n: 2 }], gain: [{ v: "further" }, { v: "promise", id: "oldshipTwo" }] }, { id: "trade", price: [{ v: "pay", n: 2 }], gain: [{ v: "bloodMax", n: 8 }] }] },
  oldshipTwo: { after: "oldship", choices: [{ id: "embrace", price: [], gain: [{ v: "heal", n: 30 }] }, { id: "split", price: [{ v: "hurt", n: 5 }], gain: [{ v: "parts", family: "grown", rarity: "rare" }] }] },
  refugees: { choices: [{ id: "take", price: [{ v: "pay", n: 2 }], gain: [{ v: "person" }] }, { id: "tow", price: [{ v: "days", n: 2 }], gain: [{ v: "containers", n: 3 }] }] },
  mines: { acts: [2, 3], choices: [{ id: "clear", price: [{ v: "hurt", n: 7 }], gain: [{ v: "lights", n: 2 }] }, { id: "grab", price: [{ v: "card", id: "shrapnel" }], gain: [{ v: "containers", n: 4 }] }] },
  letter: { acts: [2, 3], choices: [{ id: "open", price: [{ v: "card", id: "grudge" }], gain: [{ v: "parts", family: "taken", rarity: "rare" }] }, { id: "deliver", price: [{ v: "days", n: 1 }], gain: [{ v: "next", how: "unseen" }] }] },
  homesick: { choices: [{ id: "let", price: [{ v: "home" }], gain: [{ v: "heal", n: 10 }] }, { id: "talk", price: [{ v: "days", n: 1 }], gain: [{ v: "bloodMax", n: 4 }] }] },
  wake: { acts: [2, 3], choices: [{ id: "attend", price: [{ v: "days", n: 1 }], gain: [{ v: "heal", n: 20 }] }, { id: "loot", price: [{ v: "next", how: "seen" }], gain: [{ v: "containers", n: 3 }] }] },
  signalman: { acts: [2, 3], choices: [{ id: "answer", price: [{ v: "pay", n: 2 }], gain: [{ v: "lights", n: 3 }] }, { id: "wait", price: [{ v: "days", n: 1 }], gain: [{ v: "next", how: "rested" }] }] },
} as const satisfies Record<string, Signal<RunUse>>;
