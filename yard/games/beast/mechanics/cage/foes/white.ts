// D-9341 (2026-12-22): he wants one more day, so his big push has to be met by tomorrow's bars.
// No room deals him since 2026-12-24 (SCP-9192 has his rule); he is here for the runs saved with him in them.

import type { Foe } from "./foe.ts";
import { waitsADay } from "./tomorrow.ts";

export const white: Foe = {
  says: () => "When he breaks, he waits and runs in with your next turn's first card.",
  more: [
    "Until then he stays out of the cage, and he still makes his moves.",
    "No Fright adds to his push until he's in the cage: what goes past breaking before that is gone.",
    "He runs in as that first card is done, whatever the card is. If you play no card that turn, he goes on waiting.",
    "If he gets out of the cage, he waits again the next time he breaks.",
  ],
  ...waitsADay(() => true),
};
