// What happens on the road with nobody to fight (the map's "Event" stops). Each choice is a trade: what it takes, then
// what it gives, both on its button before it is pressed. `pays` can be health, gold, a card of the deck or a curse (a
// junk card the deck then holds); `gets` can be health, gold, a card or a relic. A choice the player cannot pay for is
// drawn and cannot be pressed. The game draws one it has not shown yet; walking past costs nothing. `says` is what lies
// there and cannot be seen or read on the buttons; an event whose name and picture say it all leaves it out.

import type { EventDef } from "../../../packages/mechanics/src/index.ts";

export const EVENTS: readonly EventDef[] = [
  {
    id: "cart", name: "The Cart in the Drift", says: "A supply cart lies on its side in the snow. Its driver is gone.", leave: "Leave it be",
    choices: [
      { label: "Dig out the cash box", pays: [{ health: 8 }], gets: [{ gold: 45 }] },
      { label: "Take the spare boots", pays: [{ curse: "blister" }], gets: [{ relic: "boots" }] },
    ],
  },
  {
    id: "trader", name: "A Fire off the Road", says: "A trader warms her hands at a small fire. She has soup, and she likes the look of your coat.", leave: "Walk on",
    choices: [
      { label: "Buy a bowl of soup", pays: [{ gold: 30 }], gets: [{ health: 20 }] },
      { label: "Give a coat for her goggles", pays: [{ card: "coat" }], gets: [{ relic: "goggles" }] },
    ],
  },
  {
    id: "shrine", name: "The Frozen Shrine", says: "Old coins are set in the ice, and under them something made of brass.", leave: "Bow and walk on",
    choices: [
      { label: "Reach into the ice", pays: [{ health: 10 }], gets: [{ card: "horn" }] },
      { label: "Chip the coins loose", pays: [{ curse: "blister" }], gets: [{ gold: 70 }] },
    ],
  },
];
