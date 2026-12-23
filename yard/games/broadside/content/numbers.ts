// The numbers of the run, tuned on Hard. docs/yard/broadside/run.md says what each is for.

import type { Rows } from "../../../packages/run/src/parts/rows.ts";
import type { Worths } from "../../../packages/run/src/run-verbs.ts";
import type { Weights } from "../../../packages/run/src/verbs.ts";
import type { Begin, Book } from "./types.ts";

export const NUMBERS = {
  acts: 3,
  health: 70,
  rules: { offer: 3, mends: 10, price: 1, rest: 1, foeHits: 1, hand: 5 },
  foeHits: { hard: 1, regular: 0.9 },
  mend: { hard: 0.75, regular: 1 },
} as const satisfies Book["numbers"];

/** What a run pays and offers beside its fights. The shop is in shop.ts. */
export const PAYS = {
  gold: { start: 90, won: { fight: [11, 19], hard: [26, 36], boss: [90, 110] } },
  offers: { uncommon: { fight: 36, hard: 48 }, rare: { start: 1, climb: 0.8, hard: 5 }, boss: "rare", upgraded: [0, 0.25, 0.5], remembers: 12 },
  prizes: { opening: 3, boss: 3, find: 1, hard: true, instead: [{ v: "gold", n: 50 }] },
  rest: [
    { id: "repair", does: [{ v: "mend", share: 0.3 }] },
    { id: "refit", does: [{ v: "upgrade", n: 1 }] },
  ],
  unknown: { event: 80, fight: 10, shop: 6, find: 4 },
  waits: { late: "last" },
} as const satisfies Partial<Book>;

/** The chart of a road: what stands in its rows, and what every way to its boss meets. A deck and a purse have to come before the first hard fight and the first shop. */
export const MAP = {
  rows: 11,
  ends: [2, 3, 3],
  wide: [2, 3, 3, 4, 4],
  ways: { apart: 50, fork: 30, join: 20 },
  whole: { 0: "fight", 5: "find", 10: "rest" },
  across: [{ kind: "rest", from: 3, to: 8 }, { kind: "shop", from: 2, to: 9 }, { kind: "unknown", from: 1, to: 9 }],
  others: { fight: { weight: 50 }, hard: { weight: 40, from: 3 }, shop: { weight: 8, from: 2 }, unknown: { weight: 20 } },
  mostly: "fight",
  promises: [
    { kinds: ["fight", "hard"], least: 4, most: 6 },
    { kinds: ["hard"], least: 0, most: 3, some: [0, 2] },
    { kinds: ["shop"], least: 1, most: 2 },
    { kinds: ["rest"], least: 2, most: 2 },
    { kinds: ["unknown"], least: 1, most: 3 },
    { kinds: ["find"], least: 1, most: 1 },
  ],
  running: 2,
  once: ["hard", "shop", "rest"],
  beside: ["hard"],
  forks: "differ",
} as const satisfies Rows<"fight" | "hard" | "shop" | "rest" | "unknown" | "find">;

// ---------------------------------------------------------------------------
// What the test players choose by, in points of hull.

/** What the run's verbs are worth. */
export const WORTHS = {
  gold: 1 / 3, healthMax: 2.5, leastMax: 20, low: { under: 0.4, times: 1.6 }, artifact: 45, draft: { common: 8, uncommon: 16, rare: 32 },
  remove: 20, upgrade: 18, copy: 14, promise: 30,
  next: { tailed: -8, wrongWay: -5, cold: -7, noBrakes: -6, seen: -8, deaf: 10, late: 14 },
  fight: { fight: { pays: 14, costs: 9 }, hard: { pays: 50, costs: 24 } },
  offer: 22, price: 180, rests: 60,
} as const satisfies Worths<Begin>;

/**
 * The moments an artifact can wait for, with how often each tells in a run: what an artifact is worth is counted by it.
 * The run's own first. A fight's come far more often than is written here, but most fights are won without their help.
 */
const RUN_MOMENTS = { gained: 1, stop: 33, fightWon: 18, hardWon: 4, cardTaken: 16, cardPassed: 5, cardRemoved: 4, cardUpgraded: 6, cardCopied: 1, bought: 7, shop: 4, rest: 6, event: 5, actBegun: 2 } as const;
const FIGHT_MOMENTS = { fightBegun: 6, turnBegun: 14 } as const;
export type RunMoment = keyof typeof RUN_MOMENTS;
export type FightMoment = keyof typeof FIGHT_MOMENTS;
export type Moment = RunMoment | FightMoment;

export const WEIGHTS = { often: { ...RUN_MOMENTS, ...FIGHT_MOMENTS }, energy: 6, dead: 3.5, fit: 1.2, partners: 4, rest: 0.25 } as const satisfies Weights;
