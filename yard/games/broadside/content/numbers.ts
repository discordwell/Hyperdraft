// The numbers of the run, tuned on Hard. docs/yard/broadside/run.md says what each is for.

import type { Numbers } from "../rules/book.ts";

export const NUMBERS: Numbers = {
  acts: 3,
  start: { hull: 70, gold: 90 },
  rules: { offer: 3, passGold: 8, passHull: 2, crew: 10, price: 1, repair: 1, foeHits: 1, hand: 5 },
  foeHits: { hard: 1, regular: 0.9 },
  mend: { hard: 0.75, regular: 1 },
  gold: { fight: [11, 19], hard: [26, 36], boss: [90, 110] },
  uncommon: { fight: 36, hard: 48 },
  rare: { start: 1, climb: 0.8, hard: 5 },
  upgraded: [0, 0.25, 0.5],
  price: { card: { common: 40, uncommon: 60, rare: 120 }, artifact: 130, removal: 60, removalMore: 25, vary: 0.1, sale: 0.5 },
  shelf: { common: 2, uncommon: 3, rare: 1, build: 1, artifacts: 3, odd: 1 },
  unknown: { event: 80, fight: 10, shop: 6, find: 4 },
  dock: [
    { id: "repair", does: [{ v: "repair", share: 0.3 }] },
    { id: "refit", does: [{ v: "upgrade", n: 1 }] },
  ],
  noArtifact: 50,
};

/** In points of hull: what a place in a side is worth, what a dead card in the hand costs, what each partner in the deck adds to a card. */
export const ENERGY = 6;
export const DEAD = 3.5;
export const FIT = 1.2;

/**
 * The moments an artifact can wait for, with how often each tells in a run: what an artifact is worth is counted by it.
 * The run's own first. A fight's come far more often than is written here, but most fights are won without their help.
 */
const RUN_MOMENTS = { gained: 1, stop: 33, fightWon: 18, hardWon: 4, cardTaken: 16, cardPassed: 5, cardRemoved: 4, cardUpgraded: 6, cardCopied: 1, bought: 7, shop: 4, dock: 6, event: 5, actBegun: 2 } as const;
const FIGHT_MOMENTS = { fightBegun: 6, turnBegun: 14 } as const;
export type RunMoment = keyof typeof RUN_MOMENTS;
export type FightMoment = keyof typeof FIGHT_MOMENTS;
export type Moment = RunMoment | FightMoment;
export const OFTEN: Readonly<Record<Moment, number>> = { ...RUN_MOMENTS, ...FIGHT_MOMENTS };
