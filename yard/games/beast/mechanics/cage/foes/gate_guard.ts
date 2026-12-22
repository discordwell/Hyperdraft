// The Gatehouse Guard (2026-12-22): he steps in front of whoever is aimed at, so an aim is for him and noise for the rest.

import type { Foe } from "./foe.ts";

/** Whoever is aimed at that isn't one of its own kind, the card lands on it instead, while it is loose. */
export const stepsIn: NonNullable<Foe["reaches"]> = (x, _card, at) => {
  if (x.inside || x.s.foes?.[at.uid]?.ask === x.me.ask) return null;
  x.sign("stepsIn", { thing: at.uid });
  return [x.uid];
};

export const gateGuard: Foe = {
  says: () => "Aim at anyone else and he steps in front: the card lands on him.",
  more: [
    "All the card would do to the thing you aimed at, it does to him.",
    "The front Gatehouse Guard that's loose steps in. A card you aim at a guard lands on that guard.",
    "Noise, Fright on every loose thing and Creeped Out go round him.",
    "Aim at a thing that hides and you still find it.",
    "In the cage he steps in front of nobody.",
  ],
  reaches: stepsIn,
};
