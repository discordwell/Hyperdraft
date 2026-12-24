// Sound Man (2026-12-22, a man since 2026-12-24): as the turn ends he plays the loudest card back, so that card's noise lands once more.

import type { Foe } from "./foe.ts";

export const typewriter: Foe = {
  says: () => "As your turn ends, he plays your loudest card back: that noise lands again.",
  more: [
    "Each Sound Man still loose plays it, front first, and whatever that scares runs in before the next one plays.",
    "The noise lands on everything not shut in, as loud as your card landed. It comes before your bars are weighed.",
    "If two cards were as loud, he plays the first. If you made no noise this turn, he plays nothing.",
    "What he plays is not a card of yours: nothing makes it louder, and it doesn't count in this turn's Loud.",
    "In the cage he plays nothing.",
  ],
  types: (x) => {
    const { sound } = x.s;
    if (sound === undefined) return;
    x.sign("types", { card: sound.card }, sound.landed);
    x.kit.noise(sound);
    x.kit.runIn();
  },
};
