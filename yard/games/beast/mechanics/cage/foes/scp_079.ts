// SCP-079, the Old AI (2026-12-22): every lock answers to it, so what he leaves standing is what it breaks. Before, each of
// its moves hit him and took 3 bars as well, whatever he had up: two thirds of a room that cost 27 health.

import type { Foe } from "./foe.ts";

export const scp079: Foe = {
  says: () => "Every lock here answers to it: its hits break your bars before they reach you, a bar for each point.",
  more: [
    "What the bars do not take goes on to your Block, and then to you.",
    "Your door shuts before it moves. Bars a cell takes are gone by then, and only what is still up stands in its way.",
  ],
  breaks: true,
};
