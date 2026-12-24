// SCP-7598 (2026-12-24): a penguin that explodes, and asks first. Its blast frightens everybody else for him and hurts him
// too, so he says when: a card aimed at it, any card, has it wait a turn, and then the blast is bigger for both.

import type { Foe, FoeSelf } from "./foe.ts";

/** What its first explosion is, and how much bigger each turn it waits makes the next. */
export const BLAST = { hit: 5, more: 3 } as const;
const blast = (me: FoeSelf["me"]): number => BLAST.hit + (me.grown ?? 0);

export const penguin: Foe = {
  about: "Excuse me! Would this be a good time to explode?",
  says: () => `Each turn it explodes: ${BLAST.hit} to you, ${BLAST.hit} Fright to everyone else. Aim a card at it, and it waits.`,
  more: [
    `Each turn it waits makes its next explosion ${BLAST.more} bigger, for you and for the others. Once it has exploded it starts at ${BLAST.hit} again.`,
    "Any card you aim at it will do. A second one that turn makes it no bigger.",
    "Block stops your share. Theirs comes to everyone loose, and whoever breaks runs into the cage at once and makes no more moves.",
    "In the cage it doesn't explode.",
  ],
  starts: (x) => void delete x.me.lostBy,
  at: {
    aim: (x, { mine }) => {
      if (!mine || x.me.lostBy === "asked" || x.move === null || !x.port.hesitate(x.uid)) return;
      x.me.lostBy = "asked";
      x.me.grown = (x.me.grown ?? 0) + BLAST.more;
      x.sign("politely", { thing: x.uid }, blast(x.me));
    },
  },
  blow: (x, as) => ({ amount: as.amount + (x.me.grown ?? 0), times: as.times }),
  after: (x) => {
    const n = blast(x.me), others = x.kit.loose().filter((th) => th.uid !== x.uid).map((th) => th.uid);
    delete x.me.grown;
    if (others.length === 0) return;
    x.sign("explodes", { thing: x.uid }, n, others);
    for (const uid of others) x.kit.frighten(uid, n);
    x.kit.runIn();
  },
};
