// The Same Ten: no card is ever offered, sold or taken out, and a trick done on a fight's first turn is worth more for the rest of the run
// (mechanics/line/boards.ts). The parts that add a card to a deck or take one out have nothing to do here.

import type { Content, DealFile } from "../../../packages/core/src/index.ts";

export const theSameTen = (base: Content): DealFile => ({
  name: "The Same Ten",
  face: "Ten cards and a pebble, ever. Nobody gives you one and nobody takes one. Every trick you do on turn 1 gets 3 better, for good.",
  sets: { "economy.deck": "stays", "economy.fence.removal": "none" },
  leaves: [...Object.keys(base.cards), "wood_chipper", "can_of_worms", "shopping_cart", "dumpster_key", "no_skating_sign"],
});
