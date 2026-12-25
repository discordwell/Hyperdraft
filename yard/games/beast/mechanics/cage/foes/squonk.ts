// SCP-9192 (2026-12-24): it is water till tomorrow, so its push has to be met by the bars he leaves up tonight. The rule is
// D-9341's of 2026-12-22.

import type { Foe } from "./foe.ts";
import { waitsADay } from "./tomorrow.ts";

export const squonk: Foe = {
  about: "It cries all day, and if you startle it, it's only water.",
  says: () => "When it breaks, it melts into a puddle, and runs in with your next turn's first card.",
  more: [
    "Until then it stays out of the cage, and it still makes its moves.",
    "No Fright adds to its push until it's in the cage: what goes past breaking before that is gone.",
    "It runs in as that first card is done, whatever the card is. If you play no card that turn, it stays a puddle.",
    "If it gets out of the cage, it melts again the next time it breaks.",
  ],
  ...waitsADay(() => true),
};
