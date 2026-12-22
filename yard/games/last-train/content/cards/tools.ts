// Tools: the cards any train can use.

import type { CardRows } from "../../mechanics/train/cards.ts";

export const TOOLS_CARDS = {
  rivet_gun: {
    name: "Rivet Gun", rarity: "common", cost: [1, 1], paint: "azure",
    played: [[{ do: "hit", n: 5, timesPer: "laid" }], [{ do: "hit", n: 7, timesPer: "laid" }]],
    coupled: [
      [{ do: "hit", n: 3 }, { do: "on", hears: "coupled", who: "others", then: [{ do: "activate", who: "self" }] }],
      [{ do: "hit", n: 5 }, { do: "on", hears: "coupled", who: "others", then: [{ do: "activate", who: "self" }] }],
    ],
  },
  // The sight is the player's own (mechanics/types.ts `TrainState.aim`), so a Semaphore marks a foe and does not point the train.
  semaphore: { name: "Semaphore", rarity: "uncommon", cost: [0, 0], paint: "bone", played: [[{ do: "flag", n: 2 }], [{ do: "flag", n: 3 }]], coupled: [[{ do: "flag", n: 1 }], [{ do: "flag", n: 1, to: "all" }]] },
} satisfies CardRows;
