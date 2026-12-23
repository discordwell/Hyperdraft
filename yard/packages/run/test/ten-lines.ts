// The least Book there is: a whole run in ten lines, with a fight that is one number against another. To begin a game with
// a fight of its own, copy this file and change it from the top down.
//
//   1. The cards are lists of verbs. A verb is what it does and how it is said: the run's stand in src/run-verbs.ts, and a
//      game has those it gives words for. The fight's are its own.
//   2. The door is the fight. The run asks it these eleven things and never looks inside its state, which is plain JSON
//      (src/fight-door.ts says what each has to give).
//   3. The Book is the run. What has no line in it the game does not have: here no gold, no shop, no artifact and no event.
//      Each is one more key (src/book.ts), and so is a place of the game's own (own-places.ts does that).
//   4. `runOf(book)` is its rules. A game's module gives them as `game = { content: book, rules: run }`, and then
//      `node packages/run/bin/runs.ts --game <id>` counts its runs.

import { type Book, type Card, type FightDoor, type Group, type Hands, rows, runOf, runVerbs, tongue, verb } from "../src/index.ts";

const VERBS = {
  ...runVerbs({ mend: (percent) => `Mend ${percent} in 100`, upgrade: (n) => `Upgrade ${n}` }, { upgrade: 6 }),
  might: verb<{ readonly n: number }>({ words: (p) => `Might ${p.n}`, worth: (p) => p.n * 3 }),
};
const CARDS: Record<string, Card> = {
  stick: { rarity: "starter", build: "starter", cost: 0, does: [{ v: "might", n: 2 }], up: [{ does: [{ v: "might", n: 3 }] }] },
  sword: { rarity: "common", build: "blade", cost: 0, does: [{ v: "might", n: 3 }], up: [{ does: [{ v: "might", n: 5 }] }] },
  stone: { rarity: "common", build: "stone", cost: 0, does: [{ v: "might", n: 3 }], up: [{ does: [{ v: "might", n: 5 }] }] },
  spear: { rarity: "uncommon", build: "blade", cost: 0, does: [{ v: "might", n: 4 }], up: [{ does: [{ v: "might", n: 6 }] }] },
  hill: { rarity: "rare", build: "stone", cost: 0, does: [{ v: "might", n: 7 }], up: [{ does: [{ v: "might", n: 9 }] }] },
};
const GROUPS: Record<string, Group> = {
  rat: { act: 1, rank: "fight", foes: ["rat"] }, wolf: { act: 1, rank: "hard", foes: ["wolf"] }, ogre: { act: 1, rank: "boss", foes: ["ogre"] },
  bear: { act: 2, rank: "fight", foes: ["bear"] }, giant: { act: 2, rank: "hard", foes: ["giant"] }, dragon: { act: 2, rank: "boss", foes: ["dragon"] },
};
/** Each foe's number, and what it takes off yours every turn. */
const FOES: Record<string, readonly [number, number]> = { rat: [14, 3], wolf: [22, 5], ogre: [44, 5], bear: [40, 4], giant: [60, 6], dragon: [120, 7] };

const words = tongue<Hands>({ verbs: VERBS, cards: CARDS });

type Fight = { readonly you: number; readonly youMax: number; readonly foe: number; readonly foeMax: number; readonly might: number; readonly bite: number; readonly guard: boolean; readonly turn: number };
const STRIKE = { key: "end", kind: "end", moves: false, text: "Strike" };
const GUARD = { key: "guard", kind: "guard", moves: false, text: "Give half and take half" };
const strike = (f: Fight): Fight => {
  const half = f.guard ? 0.5 : 1;
  const foe = Math.max(0, f.foe - Math.round(f.might * half));
  return { ...f, foe, you: foe === 0 ? f.you : Math.max(0, f.you - Math.round(f.bite * half)), guard: false, turn: f.turn + 1 };
};

export const door: FightDoor<Fight> = {
  start({ foes, deck, health, healthMax, rules }) {
    const [foe, bite] = FOES[foes[0] ?? ""] ?? [1, 1];
    const might = deck.flatMap((c) => words.face(c.id, c.level).does).reduce((n, u) => n + (u.v === "might" ? (u["n"] as number) : 0), 0);
    return { you: health, youMax: healthMax, foe, foeMax: foe, might, bite: Math.round(bite * rules.foeHits), guard: false, turn: 1 };
  },
  legal: (f) => (f.guard ? [STRIKE] : [GUARD, STRIKE]),
  read: (f, key) => door.legal(f).find((a) => a.key === key) ?? null,
  step: (f, act) => ({ state: act.key === "guard" ? { ...f, guard: true } : strike(f), events: [], reveals: false }),
  forecast: strike,
  over: (f) => (f.foe === 0 ? "won" : f.you === 0 ? "lost" : null),
  health: (f) => ({ you: f.you, youMax: f.youMax, foes: f.foe, foesMax: f.foeMax }),
  value: (f) => f.you - (f.foe / f.might) * f.bite,
  guess: (f) => f,
  see: (f) => f,
  result: (f) => ({ health: f.you, turns: f.turn - 1, earned: [], counts: {} }),
};

// The ten lines.
export const book: Book = {
  tongue: words,
  cards: CARDS,
  starter: ["stick", "stick", "stick"],
  groups: GROUPS,
  door,
  map: rows({ rows: 6, ends: [2], wide: [2, 3], whole: { 0: "fight", 5: "rest" }, others: { fight: { weight: 3 }, hard: { weight: 2, from: 2 }, rest: { weight: 1, from: 2 } }, beside: ["hard"] }),
  numbers: { acts: 2, health: 40, rules: { offer: 3 }, foeHits: { hard: 1, regular: 0.7 }, mend: { hard: 0.5, regular: 1 } },
  offers: { uncommon: { fight: 35, hard: 60 }, rare: { start: 4, climb: 1, hard: 6 }, boss: "rare", upgraded: [0, 0.3] },
  rest: [{ id: "sleep", does: [{ v: "mend", share: 0.4 }] }, { id: "train", does: [{ v: "upgrade", n: 1 }] }],
};

export const run = runOf(book);
export const game = { content: book, rules: run };
