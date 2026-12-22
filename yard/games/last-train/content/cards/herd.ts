// Herd: cows aboard.

import type { CardRows } from "../../mechanics/train/cards.ts";

export const HERD_CARDS = {
  cowhand: { name: "Cowhand", rarity: "common", cost: [1, 1], paint: "azure", played: [[{ do: "hit", n: 7 }, { do: "cows", who: "front", n: 1 }], [{ do: "hit", n: 9 }, { do: "cows", who: "front", n: 2 }]], coupled: [[{ do: "hit", n: 2 }, { do: "cows", who: "self", n: 1 }], [{ do: "hit", n: 2 }, { do: "cows", who: "self", n: 2 }]] },
  buckshot: { name: "Buckshot", rarity: "uncommon", cost: [1, 1], paint: "azure", played: [[{ do: "hit", n: 2, times: 5 }], [{ do: "hit", n: 2, times: 7 }]], coupled: [[{ do: "hit", n: 1, times: 3 }], [{ do: "hit", n: 1, times: 4 }]] },
} satisfies CardRows;
