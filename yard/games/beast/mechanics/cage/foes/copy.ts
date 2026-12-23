// A Wrong Copy (2026-12-22): it does after him every card he aims at anything else, and pushes harder for each, so with
// one about he asks whether a card goes to it or to what he came for. It had hit him with half of his biggest scare of
// the turn, and the turn went the same way with that rule or without it.

import type { Foe } from "./foe.ts";

/**
 * What each card it copies adds to its push for the fight, on Hard and on Regular, over a push of 3 of its own
 * (content/act2/things.ts).
 */
export const LEARNS = 3;

export const copy: Foe = {
  says: () => `It copies every card you aim at anything else, and pushes ${LEARNS} harder for each.`,
  more: [
    "A card you aim at the Wrong Copy teaches it nothing, and neither does one you aim at nobody, however loud.",
    "It copies you from inside the cage too, and keeps what it has learned if it gets out.",
    "A card that hits more than once is one card.",
    "Two Wrong Copies both copy it, and a card you aim at one of them teaches the other.",
  ],
  at: {
    aim: (x, { mine }) => {
      if (!mine) x.me.own = { ...x.me.own, saw: 1 };
    },
  },
  done: (x) => {
    if (x.me.own?.["saw"] === undefined) return;
    x.me.own = { copied: (x.me.own["copied"] ?? 0) + 1 };
    x.sign("copies", { thing: x.uid }, LEARNS);
  },
  pushes: ({ me }) => LEARNS * (me.own?.["copied"] ?? 0),
};
