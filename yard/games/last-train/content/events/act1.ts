// The Unknown stops of Act 1, each by its scene in the story (bible/story.ts).

import type { EventRows } from "./rows.ts";

export const ACT1_EVENTS = {
  "a1-desk": {
    act: 1,
    choices: [
      { key: "ask", name: "Ask at the counter", steps: [{ do: "ahead", who: "right_of_whey" }] },
      { key: "claim", name: "File a claim", steps: [{ do: "pay", n: 30 }, { do: "cards", of: "common", n: 3, upgraded: true }] },
    ],
  },
  "a1-form": {
    act: 1,
    choices: [
      { key: "sign", name: "Sign it \"Daisy\"", steps: [{ do: "money", n: 60 }, { do: "owe", what: "signed_daisy", for: "hard fights of the act" }] },
      { key: "strike", name: "Strike a line out", steps: [{ do: "lose", n: 5 }, { do: "work", work: "remove", n: 1 }] },
    ],
  },
  "a1-points": {
    act: 1,
    choices: [
      { key: "trust", name: "Trust him", steps: [{ do: "owe", what: "bum_steer", for: { left: 1 } }] },
      { key: "rob", name: "Take the money he was paid", steps: [{ do: "money", n: 35 }] },
    ],
  },
  "a1-sorry": {
    act: 1,
    after: "a1-points",
    choices: [
      { key: "right", name: "Let him make it right", not: "a1-points/rob", steps: [{ do: "fitting", of: ["uncommon"], n: 2 }] },
      // Robbed, he wants what was his back first.
      { key: "right", name: "Pay him back, and let him make it right", was: "a1-points/rob", steps: [{ do: "pay", n: 35 }, { do: "fitting", of: ["uncommon"], n: 2 }] },
      { key: "hat", name: "Take his hat", steps: [{ do: "owe", what: "hat", for: { left: 1, hard: true } }, { do: "work", work: "upgrade", n: 1 }] },
    ],
  },
  "a1-trough": {
    act: 1,
    choices: [
      { key: "eat", name: "Eat it", steps: [{ do: "grow", n: 8 }, { do: "junk" }] },
      { key: "kick", name: "Kick it over", steps: [{ do: "lose", n: 5 }, { do: "work", work: "upgrade", n: 1 }] },
    ],
  },
  "a1-yard": {
    act: 1,
    choices: [
      { key: "haul", name: "Haul a carriage out", steps: [{ do: "lose", n: 9 }, { do: "carriage", n: 1 }] },
      { key: "strip", name: "Strip one for parts", steps: [{ do: "owe", what: "late_for_the_yard", for: { left: 1 } }, { do: "fitting", of: ["common"], n: 1 }] },
    ],
  },
} as const satisfies EventRows;
