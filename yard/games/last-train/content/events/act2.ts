// The Unknown stops of Act 2, each by its scene in the story (bible/story.ts).

import type { EventRows } from "./rows.ts";

export const ACT2_EVENTS = {
  "a2-wages": {
    act: 2,
    choices: [
      { key: "hand", name: "Hold Clinker's hand out", steps: [{ do: "money", n: 11 }] },
      { key: "shovel", name: "Let him leave his shovel in the window", steps: [{ do: "owe", what: "shovel_in_the_window", for: { run: true } }, { do: "owe", what: "no_wages", for: "act" }] },
    ],
  },
  "a2-store": {
    act: 2,
    choices: [
      { key: "tab", name: "Put it on the tab", steps: [{ do: "tab", n: 30 }, { do: "fitting", of: ["uncommon", "rare"], n: 2 }] },
      { key: "rob", name: "Rob the till", steps: [{ do: "money", n: 14 }, { do: "owe", what: "till", for: { left: 1 } }] },
    ],
  },
  "a2-grill": {
    act: 2,
    choices: [
      { key: "burn", name: "Burn it down", steps: [{ do: "lose", n: 10 }, { do: "work", work: "remove", n: 2 }] },
      { key: "kitchen", name: "Get the kitchen out", steps: [{ do: "fight", who: "company_band", won: [{ do: "owe", what: "kitchen_hands", for: { run: true } }] }] },
    ],
  },
  "a2-bar": {
    act: 2,
    choices: [
      { key: "short", name: "A short one", steps: [{ do: "heal", n: 14 }] },
      { key: "bottle", name: "The whole bottle", not: "left/old_milkers", steps: [{ do: "heal", n: "full" }, { do: "owe", what: "whole_bottle", for: { left: 3 } }] },
      // The Old Milkers are behind the bar, if she left them, and nothing there costs her.
      { key: "bottle", name: "The whole bottle, and the Old Milkers pay", was: "left/old_milkers", steps: [{ do: "heal", n: "full" }] },
    ],
  },
  "a2-union": {
    act: 2,
    boss: "a2_town",
    choices: [
      { key: "feed", name: "Feed them", steps: [{ do: "pay", n: 14 }, { do: "owe", what: "downed_tools", for: "act" }] },
      { key: "borrow", name: "Borrow a hammer", steps: [{ do: "owe", what: "slow_gangs", for: "act" }, { do: "work", work: "upgrade", n: 2 }] },
    ],
  },
} as const satisfies EventRows;
