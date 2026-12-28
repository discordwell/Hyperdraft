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
  // On floors 2 to 7 (index.ts): later the cake is no bet.
  wedding: {
    says: "They come down the stairs and want a picture with it.",
    named: { smile: "Hold it up and smile", carry: "Let them carry it a while" },
    choices: [
      { id: "smile", price: [{ v: "hurt", n: 1 }], gain: [{ v: "gain", id: "cake" }] },
      { id: "carry", price: [{ v: "pay", n: 25 }], gain: [{ v: "heal", n: 5 }] },
    ],
  },
  exam: {
    // She is the girl the piano is for, come down because she can't wait: ../under.md, word for word (12-24).
    says: "It is hers, and the exam is tomorrow.",
    named: { turn: "Turn her pages to the end", carry: "Carry it on while she plays" },
    choices: [
      { id: "turn", price: [{ v: "pay", n: 25 }], gain: [{ v: "card", id: "tune" }] },
      { id: "carry", price: [{ v: "hurt", n: 2 }], gain: [{ v: "card", id: "play" }] },
    ],
  },
  dentist: {
    says: "He has never seen so many teeth in one mouth, and he has found the bad one.",
    named: { pull: "Let him pull it", fill: "Have him fill two" },
    choices: [
      { id: "pull", price: [{ v: "hurt", n: 2 }], gain: [{ v: "remove", n: 1 }] },
      { id: "fill", price: [{ v: "pay", n: 40 }], gain: [{ v: "upgrade", n: 2 }] },
    ],
  },
  cards: {
    says: "They took the lid for a table, and nobody gets up before the last trick.",
    named: { wait: "Wait for the last trick", lift: "Lift it, cards and all" },
    choices: [
      { id: "wait", price: [{ v: "pay", n: 40 }], gain: [{ v: "artifact" }] },
      { id: "lift", price: [{ v: "hurt", n: 2 }], gain: [{ v: "card", id: "through" }] },
    ],
  },
  echo: {
    says: "Every tone goes down thirty floors and comes back twice.",
    named: { twice: "Play one down and wait", look: "Look down" },
    choices: [
      { id: "twice", price: [{ v: "pay", n: 30 }], gain: [{ v: "copy", n: 1 }] },
      { id: "look", price: [{ v: "hurt", n: 3 }], gain: [{ v: "card", id: "longway" }] },
    ],
  },
  basket: {
    // It is the basket of the man underneath: this line and "Send him up a key" are ../under.md's, word for word (12-24).
    says: "He lets it down from the thirty-ninth floor for whoever stops you.",
    named: { loaf: "Eat the loaf", send: "Send him up a key" },
    choices: [
      { id: "loaf", price: [{ v: "card", id: "stuck" }], gain: [{ v: "heal", n: 6 }] },
      { id: "send", price: [{ v: "pay", n: 25 }], gain: [{ v: "remove", n: 1 }] },
    ],
  },
  soup: {
    says: "Two bowls stand on the step.",
    named: { eat: "Sit down and eat", watch: "Drink it standing" },
    choices: [
      { id: "eat", price: [{ v: "pay", n: 15 }], gain: [{ v: "heal", n: 4 }] },
      { id: "watch", price: [{ v: "healthMax", n: -1 }], gain: [{ v: "gain", id: "watch" }] },
    ],
  },
};
