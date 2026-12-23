// The Thing in the White Room (2026-12-22): it wants one more day, so its big push has to be met by tomorrow's bars.

import type { Foe } from "./foe.ts";
import { waitsADay } from "./tomorrow.ts";

export const white: Foe = {
  says: () => "When its nerve goes, it waits until tomorrow and runs in with your next turn's first card.",
  more: [
    "Until then it stays out of the cage, and it still makes its moves.",
    "No Fright panics it until it's in the cage: what goes past its nerve before that is gone.",
    "It runs in as that first card is done, whatever the card is. If you play no card that turn, it goes on waiting.",
    "That card is the one that ran it in: Lights Flicker as your first card puts up bars equal to its push.",
    "If it gets out of the cage, it waits again the next time its nerve goes.",
  ],
  ...waitsADay(() => true),
};
