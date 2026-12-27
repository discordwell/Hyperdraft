// What waits at an elevator: it stops between two floors, and somebody is in it. What is there, and choices, each a
// trade: `price` is what a choice takes and `gain` what it gives, in the verbs of the run (words.ts), and both stand on
// its button before it is pressed. One that can't be paid for is drawn and can't be pressed. Getting out is always there
// and costs nothing.

import type { Happening, UseOf } from "../../../packages/run/src/index.ts";
import type { VERBS } from "./words.ts";

type Story = Happening<UseOf<typeof VERBS>> & { readonly says: string; readonly named: Readonly<Record<string, string>>; /** What comes of each choice, said before the doors open. */ readonly then: Readonly<Record<string, string>> };

export const EVENTS: Readonly<Record<string, Story>> = {
  accounts: {
    says: "The elevator stops between two floors. The man beside you has a spreadsheet, and now he has time.",
    named: { hear: "Let him explain it", yours: "Tell him about your day" },
    then: { hear: "\"And that was only the first tab,\" he says. The doors open.", yours: "He shuts the spreadsheet. He asks how the hammock is hung." },
    choices: [
      { id: "hear", price: [{ v: "hurt", n: 6 }], gain: [{ v: "gold", n: 40 }] },
      { id: "yours", price: [], gain: [{ v: "heal", n: 8 }] },
    ],
  },
  mirror: {
    says: "All four walls are mirrors. Somebody has left a coat bag on the rail.",
    named: { bag: "Open the bag", speech: "Practise the speech" },
    then: { bag: "It is a vest. In the mirrors, four of you try it on.", speech: "Four of you say \"sure\". One of them means it." },
    choices: [
      { id: "bag", price: [{ v: "hurt", n: 5 }], gain: [{ v: "piece", id: "fleece" }] },
      { id: "speech", price: [{ v: "hurt", n: 5 }], gain: [{ v: "upgrade", n: 1 }] },
    ],
  },
  movers: {
    says: "A woman is taking forty boxes down by herself. This is the second.",
    named: { carry: "Carry some", sort: "Put something of yours in a box" },
    then: { carry: "\"Keep the jacket,\" she says. \"It was in box nine.\"", sort: "She tapes it shut and writes MISC on it." },
    choices: [
      { id: "carry", price: [{ v: "hurt", n: 5 }], gain: [{ v: "piece", id: "jacket" }] },
      { id: "sort", price: [{ v: "pay", n: 15 }], gain: [{ v: "remove", n: 1 }] },
    ],
  },
  clipboard: {
    says: "It is Bring Your Daughter to Work Day. She is nine, she has a clipboard, and she runs the elevator.",
    named: { form: "Fill in her form", rules: "Ask her how she would do it" },
    then: { form: "She reads it twice. Then she gives you her pen.", rules: "\"Everybody does one thing,\" she says. \"At the same time. I say when.\"" },
    choices: [
      { id: "form", price: [{ v: "pay", n: 20 }], gain: [{ v: "upgrade", n: 1 }] },
      { id: "rules", price: [{ v: "hurt", n: 6 }], gain: [{ v: "card", id: "allhands" }] },
    ],
  },
  voice: {
    says: "\"Somebody will be with you in two hours,\" says the voice. A courier on the floor says that it said so two hours ago.",
    named: { sleep: "Buy one of his lunches", climb: "Climb out through the roof" },
    then: { sleep: "It was for somebody on the ninth floor. It is very good.", climb: "Up there are cables, and somebody's driving gloves." },
    choices: [
      { id: "sleep", price: [{ v: "pay", n: 10 }], gain: [{ v: "heal", n: 14 }] },
      { id: "climb", price: [{ v: "hurt", n: 7 }], gain: [{ v: "piece", id: "driving" }] },
    ],
  },
};
