// SCP-4384 (2026-12-24): there is nothing in it but noise, and as the turn ends his loudest card comes back out of it, so that card's
// noise lands once more.

import type { Foe } from "./foe.ts";

/** His loudest card's noise again, as his turn ends; the Sound Man has the same (typewriter.ts). */
export const loudestAgain: Pick<Foe, "types"> = {
  types: (x) => {
    const { sound } = x.s;
    if (sound === undefined) return;
    x.sign("types", { card: sound.card }, sound.landed);
    x.kit.noise(sound);
    x.kit.runIn();
  },
};

export const hawk: Foe = {
  about: "There's nothing inside this hawk but noise. In a storm, the thunder comes out of the bird.",
  says: () => "As your turn ends, your loudest card comes back out of it: that noise lands again.",
  more: [
    "It comes out of each of them still loose, front first, and whatever that scares runs in before the next one.",
    "The noise lands on everything not shut in, as loud as your card landed. It comes before your bars are weighed.",
    "If two cards were as loud, it's the first. If you made no noise this turn, nothing comes out.",
    "What comes out is not a card of yours: nothing makes it louder, and it doesn't count in this turn's Loud.",
    "In the cage it keeps quiet.",
  ],
  ...loudestAgain,
};
