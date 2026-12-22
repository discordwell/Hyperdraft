// A Wrong Copy (2026-12-22): it does his biggest scare of the turn back to him, at half its size.

import type { Foe, FoeFold } from "./foe.ts";

/** Its hit: half of that scare, never under `LEAST` nor over `MOST`. */
const LEAST = 4;
const MOST = { regular: 12, hard: 18 } as const;
/** `me.own["scare"]`: the most Fright one card of his has landed on one thing this turn. */
const half = (x: Pick<FoeFold, "me" | "hard">): number => Math.min(x.hard ? MOST.hard : MOST.regular, Math.max(LEAST, Math.floor((x.me.own?.["scare"] ?? 0) / 2)));

export const copy: Foe = {
  says: () => "It copies your biggest scare of the turn and hits you with half of it.",
  more: [
    "Your biggest scare is the most Fright one card gave one thing this turn, its hits and its noise together.",
    `It hits for ${LEAST} at least, and for ${MOST.regular} at most on Regular and ${MOST.hard} on Hard.`,
    "Two Wrong Copies copy the same scare.",
  ],
  at: { turnStart: (x) => void delete x.me.own },
  done: (x, card) => {
    const was = half(x);
    x.me.own = { scare: Math.max(x.me.own?.["scare"] ?? 0, ...Object.values(card.given)) };
    if (!x.inside && half(x) !== was) x.sign("copies", { thing: x.uid }, half(x));
  },
  blow: (x) => ({ amount: half(x), times: 1 }),
};
