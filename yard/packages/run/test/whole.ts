// A Book that takes every part a run can have, and every verb of the run: gold, cards and artifacts, a shop, a rest, events
// that promise others, unknown stops, and ways a fight can begin. Its fight is the one of the ten lines.

import { type Artifact, type Book, type Card, type Happening, type Hands, rows, runOf, runVerbs, tongue, verb } from "../src/index.ts";
import { book as least } from "./ten-lines.ts";

type Begin = "tired" | "rested" | "crowned";
type Mine = { readonly gold: true; readonly begin: Begin };

const VERBS = {
  ...runVerbs<Begin>({
    gold: (n) => `Get ${n} gold`, pay: (n) => `Pay ${n} gold`, heal: (n) => `Heal ${n}`, mend: (p) => `Mend ${p} in 100`, hurt: (n) => `Lose ${n} health`, healthMax: (n) => `${n} most health`,
    card: (name, n, up) => `Get ${n} ${name}${up ? "+" : ""}`, lose: (name) => `Lose ${name}`, stays: (name) => `${name} stays`, salvage: () => "Take back a card you left",
    next: (how) => `The next fight begins ${how}`, promise: (id) => `Later: ${id}`, remove: (n) => `Take out ${n}`, upgrade: (n) => `Upgrade ${n}`, copy: (n) => `Copy ${n}`, change: (n) => `Change ${n}`,
    draft: (rarity) => `Take a ${rarity ?? "new"} card`, artifact: () => "Find an artifact", gain: (name) => `Get ${name}`, fight: (rank) => `Win a ${rank} fight`,
    offer: (n) => `${n} more cards on offer`, price: (p) => `Shops ask ${p} in 100 more`, rests: (p) => `Rests mend ${p} in 100 more`,
  }, { gold: 0.3, healthMax: 2, leastMax: 10, low: { under: 0.4, times: 1.5 }, artifact: 20, draft: { common: 6, uncommon: 10, rare: 20 }, remove: 5, upgrade: 8, copy: 6, change: 6, promise: 10, next: { tired: -5, rested: 5, crowned: 8 }, fight: { fight: { pays: 12, costs: 8 }, hard: { pays: 24, costs: 16 } }, offer: 10, price: 20, rests: 15 }),
  might: verb<{ readonly n: number }>({ words: (p) => `Might ${p.n}`, worth: (p) => p.n * 3 }),
};
const CARDS: Record<string, Card> = { ...least.cards, debt: { rarity: "curse", build: "curse", cost: null, does: [], up: [] }, oath: { rarity: "curse", build: "curse", cost: null, bound: true, does: [], up: [] } };
const ARTIFACTS: Record<string, Artifact> = {
  bell: { tier: "opening", always: [{ v: "offer", n: 1 }] }, cloak: { tier: "opening", always: [{ v: "rests", by: 0.5 }] }, scales: { tier: "opening", always: [{ v: "price", by: -0.2 }] },
  cup: { tier: "plain", when: [{ on: "fightWon", does: [{ v: "heal", n: 2 }] }] }, coin: { tier: "plain", when: [{ on: "gained", does: [{ v: "gold", n: 30 }] }] }, map: { tier: "plain", when: [{ on: "stop", every: 3, does: [{ v: "gold", n: 5 }] }] },
  anvil: { tier: "plain", rest: [{ id: "forge", does: [{ v: "upgrade", n: 2 }, { v: "hurt", n: 3 }] }] },
  crown: { tier: "boss", when: [{ on: "gained", does: [{ v: "healthMax", n: 8 }] }] }, spurs: { tier: "boss", always: [{ v: "offer", n: 1 }] },
  ring: { tier: "event", when: [{ on: "actBegun", does: [{ v: "artifact" }] }] },
};
const EVENTS: Record<string, Happening> = {
  smith: { choices: [{ id: "pay", price: [{ v: "pay", n: 20 }], gain: [{ v: "upgrade", n: 1 }] }, { id: "copy", price: [{ v: "hurt", n: 5 }], gain: [{ v: "copy", n: 1 }] }, { id: "wait", price: [], gain: [{ v: "next", how: "rested" }] }] },
  thief: { choices: [{ id: "chase", price: [{ v: "fight", rank: "fight" }], gain: [{ v: "artifact" }] }, { id: "duel", price: [{ v: "fight", rank: "hard" }], gain: [{ v: "draft", rarity: "rare" }] }, { id: "pay", price: [{ v: "card", id: "debt" }], gain: [{ v: "gold", n: 40 }] }] },
  child: { acts: [1], choices: [{ id: "swear", price: [{ v: "card", id: "oath" }, { v: "next", how: "tired" }], gain: [{ v: "promise", id: "grown" }] }, { id: "crown", price: [], gain: [{ v: "next", how: "crowned" }] }] },
  grown: { after: "child", choices: [{ id: "keep", price: [{ v: "lose", id: "oath" }], gain: [{ v: "gain", id: "ring" }] }, { id: "refuse", price: [{ v: "stays", id: "oath" }], gain: [{ v: "salvage" }] }] },
  well: { choices: [{ id: "drink", price: [{ v: "healthMax", n: -5 }], gain: [{ v: "remove", n: 2 }] }, { id: "rest", price: [], gain: [{ v: "mend", share: 1 }] }] },
};

export const book: Book<Mine> = {
  tongue: tongue<Hands<Begin>>({
    verbs: VERBS, cards: CARDS, artifacts: ARTIFACTS, names: { stick: "Stick" },
    phrases: { when: { gained: () => "", fightWon: () => "After a fight", stop: (n) => `Every ${n} stops`, actBegun: () => "When an act begins" }, rest: (says) => `Rests also offer: ${says}`, unplayable: "It does nothing." },
    weigh: { often: { stop: 14, fightWon: 8, actBegun: 1, rest: 3 }, energy: 0, dead: 3, fit: 0, partners: 0, rest: 0.25 },
  }),
  cards: CARDS, starter: [...least.starter], groups: { ...least.groups, moth: { act: 1, rank: "fight", soft: true, foes: ["rat"] } },
  // The fight of the ten lines knows only its own cards.
  door: { ...least.door, start: (setup) => least.door.start({ ...setup, deck: setup.deck.filter((c) => c.id in least.cards) }) },
  map: rows({
    rows: 7, ends: [2, 3], wide: [2, 3], ways: { apart: 3, fork: 2, join: 1 }, whole: { 0: "fight", 3: "find", 6: "rest" }, across: [{ kind: "shop", from: 1, to: 5 }],
    others: { fight: { weight: 4 }, unknown: { weight: 4 }, hard: { weight: 2, from: 2 } }, promises: [{ kinds: ["fight", "hard"], least: 1, most: 4 }, { kinds: ["hard"], least: 0, most: 2, some: [0, 1] }, { kinds: ["unknown"], least: 1, most: 3 }],
    running: 2, once: ["hard", "shop"], beside: ["hard"], forks: "differ",
  }),
  numbers: { acts: 2, health: 50, rules: { offer: 3, mends: 4, luck: 1 }, foeHits: { hard: 0.8, regular: 0.6 }, mend: { hard: 0.5, regular: 1 } },
  gold: { start: 60, won: { fight: [8, 14], hard: [18, 26], boss: [50, 60] } },
  offers: { uncommon: { fight: 35, hard: 60 }, rare: { start: 4, climb: 1, hard: 6 }, boss: "rare", upgraded: [0, 0.3], remembers: 6 },
  artifacts: ARTIFACTS,
  prizes: { opening: 3, boss: 2, find: 1, hard: true, instead: [{ v: "gold", n: 25 }] },
  shop: { price: { card: { common: 20, uncommon: 35, rare: 60 }, artifact: 70, vary: 0.1, sale: 0.5 }, shelf: { common: 2, uncommon: 1, rare: 1, build: { n: 1, odds: { common: 1 } }, artifacts: 2, odd: 1 }, odd: { salve: { price: 15, does: [{ v: "heal", n: 10 }] } }, removal: { price: 25, more: 10 } },
  rest: [{ id: "sleep", does: [{ v: "mend", share: 0.3 }] }, { id: "train", does: [{ v: "upgrade", n: 1 }] }],
  events: EVENTS,
  unknown: { event: 6, fight: 2, shop: 1, find: 1 },
  waits: { crowned: "last" },
};

export const run = runOf(book);
