// The Typewriter (2026-12-22): as his turn ends it types his loudest card, so that card's noise lands once more.

import type { Foe } from "./foe.ts";

export const typewriter: Foe = {
  says: () => "As your turn ends, it types your loudest card: that noise lands again.",
  more: [
    "Each Typewriter still loose types, front first, and whatever that scares runs in before the next one types.",
    "The noise lands on everything not shut in, as loud as your card landed. It is typed before your bars are weighed.",
    "If two cards were as loud, it types the first. If you made no noise this turn, it types nothing.",
    "What it types is not a card of yours: nothing makes it louder, and it is no part of the big noise.",
    "In the cage it types nothing.",
  ],
  types: (x) => {
    const { sound } = x.s;
    if (x.inside || sound === undefined) return;
    x.sign("types", { card: sound.card }, sound.landed);
    x.kit.noise(sound);
    x.kit.runIn();
  },
};
