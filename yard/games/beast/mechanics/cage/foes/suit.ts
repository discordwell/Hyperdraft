// SCP-4723 (2026-12-24): cats everybody takes for men in suits. What he aims at the man goes over the cat, so the room asks
// for noise, and for cards that frighten everyone.

import type { Foe } from "./foe.ts";

export const suit: Foe = {
  about: "Everybody sees a man in a suit. Cameras see a cat with a gun in its mouth.",
  // Regression (a player, 2026-12-28): "Everything else finds the cat" was read as: aim at the cat, and not at the man.
  says: () => "A card you aim at him goes over, man or cat. Only noise and cards you don't aim reach him.",
  more: [
    "What the card does to the one it's aimed at is lost. Its noise still lands, and so does all it does for you and your cage.",
    "Noise finds the cat, and so do Chills and cards that frighten every loose thing.",
  ],
  reaches: (x, _card, at) => {
    if (at.uid !== x.uid || x.inside) return null;
    x.sign("overIt", { thing: x.uid });
    return [];
  },
};
