// What happens on the road with nobody to fight (the map's "Event" stops). Each choice is a trade: what it takes, then
// what it gives, both on its button before it is pressed. `pays` can be health, gold, a card of the deck or a curse (a
// junk card the deck then holds); `gets` can be health, gold, a card or a relic. A choice the player cannot pay for is
// drawn and cannot be pressed. The game draws one it has not shown yet; walking past costs nothing.

import type { EventDef } from "../../../packages/mechanics/src/index.ts";

export const EVENTS: readonly EventDef[] = [
  {
    id: "dealer", name: "A Dealer's Cart", says: "A plate dealer has a cart half full of shells and a pair of scales.", leave: "Walk on",
    choices: [
      { label: "Sell him a rib or two", pays: [{ health: 8 }], gets: [{ gold: 45 }] },
      { label: "Buy the stone off his neck", pays: [{ gold: 40 }], gets: [{ relic: "stone" }] },
    ],
  },
  {
    id: "burrow", name: "A Dry Burrow", says: "Somebody has slept here, and barred it from inside.", leave: "Walk on",
    choices: [
      { label: "Dig for what they left", pays: [{ curse: "grit_in" }], gets: [{ gold: 70 }] },
      { label: "Sit and set your plates", pays: [{ gold: 20 }], gets: [{ health: 15 }] },
    ],
  },
];
