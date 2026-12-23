// What waits at an unknown stop when it is no fight: what is there, and choices, each a trade. `price` is what a choice
// takes and `gain` what it gives, in the verbs of the run (words.ts), and both stand on its button before it is pressed.
// One that can't be paid for is drawn and can't be pressed. Walking on is always there and costs nothing.

import type { Happening, UseOf } from "../../../packages/run/src/index.ts";
import type { VERBS } from "./words.ts";

type Story = Happening<UseOf<typeof VERBS>> & { readonly says: string; readonly named: Readonly<Record<string, string>> };

export const EVENTS: Readonly<Record<string, Story>> = {
  crack: {
    says: "A cold draught comes through the wall. Coins are heaped behind it, and something is breathing.",
    named: { reach: "Reach in to the shoulder", dig: "Pull the stones out" },
    choices: [
      { id: "reach", price: [{ v: "hurt", n: 7 }], gain: [{ v: "gold", n: 45 }] },
      { id: "dig", price: [{ v: "card", id: "back" }], gain: [{ v: "gain", id: "ladle" }] },
    ],
  },
  peddler: {
    says: "He sells down here because nobody checks his prices. He is short of company.",
    named: { talk: "Hear all of his troubles", trade: "Pay him to take something off you" },
    choices: [
      { id: "talk", price: [{ v: "healthMax", n: -5 }], gain: [{ v: "gain", id: "ledger" }] },
      { id: "trade", price: [{ v: "pay", n: 20 }], gain: [{ v: "remove", n: 1 }] },
    ],
  },
  stool: {
    says: "Your grandmother's stool, dry as the day she lost it. Her tools are under it.",
    named: { work: "Work through the night", sit: "Sit until your legs come back" },
    choices: [
      { id: "work", price: [{ v: "hurt", n: 5 }], gain: [{ v: "upgrade", n: 2 }] },
      { id: "sit", price: [], gain: [{ v: "heal", n: 8 }] },
    ],
  },
};
