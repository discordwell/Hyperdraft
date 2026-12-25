// What happens on the road with nobody to fight (the map's "Event" stops). Each choice is a trade: what it takes, then
// what it gives, both on its button before it is pressed. `pays` can be health, gold, a card of the deck or a curse (a
// junk card the deck then holds); `gets` can be health, gold, a card or a relic. A choice the player cannot pay for is
// drawn and cannot be pressed. The game draws one it has not shown yet; walking past costs nothing. `says` is what lies
// there and cannot be seen or read on the buttons; an event whose name and picture say it all leaves it out.

import type { EventDef } from "../../../packages/mechanics/src/index.ts";

export const EVENTS: readonly EventDef[] = [
  {
    id: "plate", name: "Left by the Fire", says: "A plate, a glass, and a note that asks for a pull request.", leave: "Leave them",
    choices: [
      { label: "Eat", pays: [{ curse: "warning" }], gets: [{ health: 25 }] },
      { label: "Take them along", pays: [{ health: 6 }], gets: [{ gold: 60 }] },
    ],
  },
  {
    id: "whiteboard", name: "The Whiteboard", says: "Somebody drew the whole system once, and wrote do not wipe under it.", leave: "Do not wipe",
    choices: [
      { label: "Wipe one corner", pays: [{ card: "fix" }], gets: [{ card: "think" }] },
      { label: "Copy it down", pays: [{ health: 8 }], gets: [{ card: "fan" }] },
    ],
  },
];
