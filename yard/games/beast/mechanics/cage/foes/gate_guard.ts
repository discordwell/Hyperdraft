// Hammer Down (2026-12-22): bars first and scares after, because he knocks down what goes up beside a thing in the cage. No room deals
// him since 2026-12-24 (SCP-1175 has his rule); he is here for the runs saved with him in them.

import type { Foe } from "./foe.ts";
import { smashesNew } from "./goat.ts";

export const gateGuard: Foe = {
  says: () => "Put your bars up first: once anything is in the cage, he knocks down every bar you add.",
  more: [
    "Whatever else a card of yours does, it still does.",
    "Bars a card sets up for your next turn still come, and so do bars that no card puts up.",
    "He does it while he's loose and while he's in the cage himself. Once he's shut in, he's done.",
    "Once a door has shut and the cage is empty, your bars go up again.",
  ],
  ...smashesNew,
};
