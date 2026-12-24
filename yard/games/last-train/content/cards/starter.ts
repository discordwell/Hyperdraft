// The starter (LN77): weak on purpose, a coupled one at a third of its Play. A row is one card (mechanics/train/cards.ts
// `CardRow`); its acts at both tiers are the language's (mechanics/language.ts), the second the upgraded card's.

import type { CardRows } from "../../mechanics/train/cards.ts";

export const STARTER_CARDS = {
  headbutt: { name: "Headbutt", rarity: "starter", cost: [1, 1], paint: "azure", played: [[{ do: "hit", n: 6 }], [{ do: "hit", n: 9 }]], coupled: [[{ do: "hit", n: 2 }], [{ do: "hit", n: 3 }]] },
  brace: { name: "Brace", rarity: "starter", cost: [1, 1], paint: "bone", played: [[{ do: "block", n: 5 }], [{ do: "block", n: 8 }]], coupled: [[{ do: "block", n: 2 }], [{ do: "block", n: 3 }]] },
} satisfies CardRows;
