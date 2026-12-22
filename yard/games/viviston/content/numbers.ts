// The numbers of the run. The lead tunes them.

import type { Numbers } from "../rules/book.ts";

export const NUMBERS: Numbers = {
  acts: 3,
  start: { blood: 70, racks: 16, containers: 9, lights: 40, arms: 5 },
  rules: { shown: 0, eat: 1, strip: 1, heal: 1, price: 0, grown: 3, lift: 0, foeHits: 1 },
  foeHits: { hard: 1, regular: 0.75 },
  mend: { hard: 0.5, regular: 0.5 },
  dark: 3,
  stops: { fight: 5, hard: 2, port: 2, quiet: 2, lifeboat: 1, graveyard: 1, signal: 2 },
  more: 1,
  extra: ["fight", "hard", "signal"],
  shows: { fight: 2, hard: 3, boss: 3 },
  eat: [5, 7, 9],
  heal: 22,
  weight: { common: 10, uncommon: 6, rare: 3 },
  furthered: [0, 0.15, 0.3],
  lifeboat: 3,
  port: {
    deals: { part: 3, person: 1, surgery: 1, blood: 1 },
    part: { common: [1, 2], uncommon: [2, 3], rare: [4, 5] },
    furthered: 1,
    person: [3, 5],
    surgery: [2, 3],
    blood: [1, 2],
    each: 12,
  },
  graveyard: { parts: 3, salvage: 3, hands: { common: 1, uncommon: 2, rare: 4 } },
  noPerson: 2,
};

/** In points of blood: what a hand is worth, what a dead card in the hand costs, what each partner in the deck adds to a card. */
export const HAND = 5;
export const DEAD = 3.5;
export const FIT = 1.2;

/** The moments somebody aboard can wait for, with how often each comes in a run. The run's own first. */
const RUN_MOMENTS = {
  gained: 1, stop: 30, day: 38, fightWon: 17, hardWon: 5, grafted: 11, eaten: 6, stripped: 4, furthered: 3, wentHome: 3, port: 4, dealt: 7, quiet: 4, healed: 4, signal: 5, actBegun: 2,
} as const;
const FIGHT_MOMENTS = { fightBegun: 8, turnBegun: 20 } as const;
export type Moment = keyof typeof RUN_MOMENTS | keyof typeof FIGHT_MOMENTS;
export const OFTEN: Readonly<Record<Moment, number>> = { ...RUN_MOMENTS, ...FIGHT_MOMENTS };
