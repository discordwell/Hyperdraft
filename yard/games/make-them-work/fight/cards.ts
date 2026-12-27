// A dozen cards, a stand-in as the whole fight is: how much work a card hands over, and what it keeps off him. A card is a list of
// verbs with their numbers, and its words are made from them.

import { type Card, type UseOf, verb } from "../../../packages/run/src/index.ts";

/** What a verb of the fight may do (door.ts). */
export type Work = {
  /** Hands hours of work to the one it is aimed at, or to everybody in the room. */
  hand(n: number, at: "aim" | "all"): void;
  shrug(n: number): void;
  draw(n: number): void;
};
type N = { readonly n: number };

export const FIGHT_VERBS = {
  hand: verb<N, Work>({ aims: "foe", run: (c, p) => c.hand(p.n, "aim"), words: (p) => `Hand over ${p.n} hours`, worth: (p) => p.n }),
  room: verb<N, Work>({ run: (c, p) => c.hand(p.n, "all"), words: (p) => `Hand everybody ${p.n} hours`, worth: (p) => p.n * 1.6 }),
  shrug: verb<N, Work>({ run: (c, p) => c.shrug(p.n), words: (p) => `Shrug off ${p.n}`, worth: (p) => p.n * 0.9 }),
  draw: verb<N, Work>({ run: (c, p) => c.draw(p.n), words: (p) => `Draw ${p.n}`, worth: (p) => p.n * 3 }),
};

type Does = UseOf<typeof FIGHT_VERBS>[];
const card = (rarity: Card["rarity"], build: string, cost: number, does: Does, up: Does): Card => ({ rarity, build, cost, does, up: [{ does: up }] });

export const CARDS: Readonly<Record<string, Card>> = {
  ask: card("starter", "starter", 1, [{ v: "hand", n: 6 }], [{ v: "hand", n: 9 }]),
  shrug: card("starter", "starter", 1, [{ v: "shrug", n: 5 }], [{ v: "shrug", n: 8 }]),
  gutters: card("starter", "starter", 1, [{ v: "room", n: 4 }], [{ v: "room", n: 6 }]),
  garage: card("starter", "starter", 2, [{ v: "hand", n: 13 }], [{ v: "hand", n: 18 }]),
  note: card("starter", "starter", 0, [{ v: "hand", n: 3 }], [{ v: "hand", n: 5 }]),
  otherlawn: card("common", "hand", 1, [{ v: "hand", n: 10 }], [{ v: "hand", n: 14 }]),
  reply: card("common", "room", 1, [{ v: "room", n: 5 }], [{ v: "room", n: 8 }]),
  sowhat: card("common", "calm", 1, [{ v: "shrug", n: 9 }], [{ v: "shrug", n: 13 }]),
  nap: card("common", "calm", 1, [{ v: "shrug", n: 4 }, { v: "draw", n: 2 }], [{ v: "shrug", n: 8 }, { v: "draw", n: 2 }]),
  lunch: card("uncommon", "calm", 1, [{ v: "shrug", n: 8 }, { v: "hand", n: 8 }], [{ v: "shrug", n: 11 }, { v: "hand", n: 11 }]),
  allhands: card("uncommon", "room", 1, [{ v: "room", n: 9 }], [{ v: "room", n: 13 }]),
  street: card("rare", "room", 2, [{ v: "room", n: 22 }, { v: "draw", n: 1 }], [{ v: "room", n: 30 }, { v: "draw", n: 1 }]),
};
