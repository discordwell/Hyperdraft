// The Thing from the Bottom (2026-12-22): it is so big that an aim is always for it, and only noise is for the rest.
//
// Until later the same day it squeezed the others out of the cage as it ran in. Whoever stood beside it was caged and shut
// in before it, so that seldom came up, and a player who did not read it lost no more than one who did.

import type { Foe } from "./foe.ts";

/** Whoever is aimed at that isn't one of its own kind, the card lands on it instead, while it is loose. */
export const stepsIn: NonNullable<Foe["reaches"]> = (x, _card, at) => {
  if (x.inside || x.s.foes?.[at.uid]?.ask === x.me.ask) return null;
  x.sign("stepsIn", { thing: at.uid });
  return [x.uid];
};

export const runner: Foe = {
  says: () => "It's so big that a card you aim at anyone else lands on it.",
  more: [
    "All the card would do to the thing you aimed at, it does to this one.",
    "Noise, Fright on every loose thing and Creeped Out go round it.",
    "Aim at a thing that hides and you still find it.",
    "In the cage it's in nobody's way.",
  ],
  reaches: stepsIn,
};
