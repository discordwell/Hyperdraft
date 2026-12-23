// The Unknown stops of Act 3, each by its scene in the story (bible/story.ts).

import type { EventRows } from "./rows.ts";

export const ACT3_EVENTS = {
  "a3-wait": {
    act: 3,
    choices: [
      { key: "favour", name: "Ask a favour", steps: [{ do: "ask", of: "favour" }] },
      { key: "shake", name: "Shake his hand", steps: [{ do: "shrink", n: 12 }, { do: "owe", what: "deaths_hand", for: { run: true } }] },
    ],
  },
  "a3-moon": {
    act: 3,
    choices: [
      { key: "look", name: "Let the herd look a while", steps: [{ do: "heal", n: 20 }, { do: "late" }] },
      { key: "jump", name: "Jump it", steps: [{ do: "lose", n: 8 }, { do: "jump" }] },
    ],
  },
  "a3-auction": {
    act: 3,
    choices: [
      { key: "sell", name: "Sell", steps: [{ do: "ask", of: "sell" }] },
      { key: "bid", name: "Bid", steps: [{ do: "pay", n: 120, all: true }, { do: "fitting", of: ["rare"], n: 3 }] },
    ],
  },
  "a3-tent": {
    act: 3,
    choices: [
      { key: "repent", name: "Repent", steps: [{ do: "ask", of: "repent", n: 3 }] },
      { key: "plate", name: "Pass the plate", steps: [{ do: "money", n: 90 }, { do: "junk" }] },
    ],
  },
  "a3-wreck": {
    act: 3,
    choices: [
      { key: "boiler", name: "Take his boiler", steps: [{ do: "owe", what: "loose_boiler", for: { run: true } }, { do: "fitting", of: ["rare"], n: "any" }] },
      { key: "bury", name: "Bury him", steps: [{ do: "heal", n: 12 }, { do: "work", work: "upgrade", n: 1 }] },
    ],
  },
  "a3-camp": {
    act: 3,
    choices: [
      { key: "coffee", name: "Drink it", steps: [{ do: "owe", what: "riders_coffee", for: { left: 3 } }] },
      { key: "horses", name: "Take the horses", steps: [{ do: "fight", who: "outriders", won: [{ do: "fitting", of: ["uncommon", "rare"], n: 2 }] }] },
    ],
  },
} as const satisfies EventRows;
