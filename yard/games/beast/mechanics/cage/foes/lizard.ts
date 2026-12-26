// SCP-1779 (2026-12-24): lizards that eat his prize money and grow with it. Left loose they double it, and are harder to
// hold for every coin, so he decides how long he lets them eat.

import type { Foe, FoeSelf } from "./foe.ts";

/** A meal: the prize money it takes, how much harder it pushes for it, and the most of them in a fight. */
const MEAL = { money: 2, push: 2, most: 3 } as const;
/** How many times over he gets it back. */
const BACK = 2;
/** What it has eaten, and the push that is. */
export const eaten = (me: Pick<FoeSelf["me"], "ate">): NonNullable<FoeSelf["me"]["ate"]> => me.ate ?? { money: 0, push: 0 };
/** The prize money it coughs up as a door shuts on it now. */
export const givesBack = (me: Pick<FoeSelf["me"], "ate">): number => BACK * eaten(me).money;

export const lizard: Foe = {
  about: "It eats nothing but coins and grows with every one. Don't touch its change.",
  says: () => `Each turn it eats ${MEAL.money} prize money and pushes ${MEAL.push} harder. Shut it in, and you get double back.`,
  more: [
    `It eats right after its own move, ${MEAL.most} times in a fight at most, and only while it's loose. Take its move, and it eats nothing.`,
    "With no prize money left it eats nothing.",
    "You get double back as a door shuts on it, one you hold too. What it has eaten stays in it if it gets out of the cage.",
  ],
  pushes: ({ me }) => eaten(me).push,
  after: (x) => {
    const had = eaten(x.me), n = Math.min(MEAL.money, x.port.purse());
    if (x.inside || n <= 0 || had.push >= MEAL.push * MEAL.most) return;
    x.port.pay(n);
    x.me.ate = { money: had.money + n, push: had.push + MEAL.push };
    x.sign("eatsMoney", { thing: x.uid }, n);
  },
  falls: (x, how) => {
    const n = givesBack(x.me);
    if (how !== "shut" || n === 0) return;
    x.sign("coughsUp", { thing: x.uid }, n);
    x.port.earn(n);
    x.s.gaveBack = (x.s.gaveBack ?? 0) + n;
  },
};
