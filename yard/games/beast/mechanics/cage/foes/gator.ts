// SCP-3579 (2026-12-24): every one is the same alligator, so a card is worth as much as there are of them, and all of them want
// bars at once.

import type { Foe } from "./foe.ts";

export const gator: Foe = {
  about: "You can order them by telephone. They come out of the nearest water, and a puddle will do.",
  says: () => "They're all the same alligator: a card you aim at one lands on every one that's loose.",
  more: [
    "All the card would do to the one you aimed at, it does to each of them, a prize too.",
    "Your noise reaches each of them once, as it reaches everyone.",
    "One in the cage takes nothing of a card you aim at the others.",
    "A card that swaps two swaps only the one you aimed at, and one that pays pays each of them.",
  ],
  // Asked of the front one alone: the others would send it on to all of them again. The one he aimed at comes first.
  reaches: (x, _card, at) => {
    const same = (th: { readonly uid: number }): boolean => x.s.foes?.[th.uid]?.ask === x.me.ask;
    if (x.nth !== 0 || !same(at)) return null;
    const others = x.kit.loose().filter((th) => th.uid !== at.uid && same(th));
    return others.length === 0 ? null : [at.uid, ...others.map((th) => th.uid)];
  },
};
