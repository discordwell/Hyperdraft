// What waits at an unknown stop when it is no fight: what is there, and choices, each a trade. `price` is what a choice
// takes and `gain` what it gives, in the verbs of the run (words.ts), and both stand on its button before it is pressed.
// One that can't be paid for is drawn and can't be pressed. Walking on is always there and costs nothing.

import type { Happening, UseOf } from "../../../packages/run/src/index.ts";
import type { VERBS } from "./words.ts";

type Story = Happening<UseOf<typeof VERBS>> & { readonly says: string; readonly named: Readonly<Record<string, string>> };

export const EVENTS: Readonly<Record<string, Story>> = {
  door: {
    says: "The landing narrows to one door's width.",
    named: { force: "Force it through", off: "Take the legs off" },
    choices: [
      { id: "force", price: [{ v: "hurt", n: 3 }], gain: [{ v: "upgrade", n: 2 }] },
      { id: "off", price: [{ v: "pay", n: 25 }], gain: [{ v: "remove", n: 1 }] },
    ],
  },
  tuner: {
    says: "He hears it from two floors down and puts out his hand for it.",
    named: { let: "Let him", hurry: "Take his gloves and go" },
    choices: [
      { id: "let", price: [{ v: "pay", n: 20 }], gain: [{ v: "upgrade", n: 1 }] },
      { id: "hurry", price: [{ v: "card", id: "stuck" }], gain: [{ v: "gain", id: "gloves" }] },
    ],
  },
  soup: {
    says: "Two bowls stand on the step.",
    named: { eat: "Sit down and eat", watch: "Drink it standing" },
    choices: [
      { id: "eat", price: [{ v: "pay", n: 15 }], gain: [{ v: "heal", n: 4 }] },
      { id: "watch", price: [{ v: "healthMax", n: -2 }], gain: [{ v: "gain", id: "watch" }] },
    ],
  },
};
