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
  // The seven below came on 27 December 2026: a run that is won stops at seven elevators or eight, and with five stories two came twice.
  pitch: {
    says: "He has until the top floor to explain his company. The elevator stops, and he starts again from the beginning.",
    named: { hear: "Hear him out", what: "Ask him what it does" },
    then: { hear: "\"So, are you in?\" he asks. You get it in writing.", what: "He crosses out one line after the other. One of them is yours." },
    choices: [
      { id: "hear", price: [{ v: "hurt", n: 6 }], gain: [{ v: "card", id: "offer" }] },
      { id: "what", price: [{ v: "hurt", n: 4 }], gain: [{ v: "remove", n: 1 }] },
    ],
  },
  leaving: {
    says: "There is a cake on the floor, and a card that everybody has signed. Nobody can say who is leaving.",
    named: { slice: "Have a slice", you: "Say that it is you" },
    then: { slice: "It said GOOD LUCK and a name. You have eaten the name.", you: "Everybody claps. There is an envelope, and you have to say a few words." },
    choices: [
      { id: "slice", price: [], gain: [{ v: "heal", n: 10 }] },
      { id: "you", price: [{ v: "hurt", n: 7 }], gain: [{ v: "gold", n: 45 }] },
    ],
  },
  alarms: {
    says: "A doctor in training has sat down for a moment and is asleep. Six alarms are set, four minutes apart.",
    named: { off: "Turn them all off", take: "Take one along" },
    then: { off: "It is quiet all the way up. Somebody else takes the shift.", take: "The one for 4:55. Nobody will miss it." },
    choices: [
      { id: "off", price: [{ v: "hurt", n: 5 }], gain: [{ v: "card", id: "sleepin" }] },
      { id: "take", price: [], gain: [{ v: "card", id: "alarm", up: 1 }] },
    ],
  },
  retired: {
    says: "He retired at forty, and he has a schedule for it. Now is when he stretches.",
    named: { join: "Stretch with him", after: "Ask what comes after this" },
    then: { join: "He writes down eleven minutes for you. You are ahead of the plan.", after: "He looks at the schedule for a long time. Then he lies down on the floor." },
    choices: [
      { id: "join", price: [{ v: "hurt", n: 5 }], gain: [{ v: "upgrade", n: 1 }] },
      { id: "after", price: [], gain: [{ v: "heal", n: 9 }] },
    ],
  },
  sleep: {
    says: "She sells an app for falling asleep. She has been up with it for two nights.",
    named: { buy: "Buy a week of it", show: "Show her how you do it" },
    then: { buy: "It is rain on a tent. You are gone before the tent is up.", show: "You shut your eyes. She writes down: \"No app?\"" },
    choices: [
      { id: "buy", price: [{ v: "pay", n: 15 }], gain: [{ v: "heal", n: 18 }] },
      { id: "show", price: [], gain: [{ v: "card", id: "snooze", up: 1 }] },
    ],
  },
  bet: {
    says: "He runs in the elevator, so as not to lose the time. He has bet that you get out first.",
    named: { stay: "Stay in", plug: "Pull the plug" },
    then: { stay: "On the ninth floor he is out of breath, and you are still standing there. He pays.", plug: "The belt stops. \"Keep it,\" he says. \"I have one on every floor.\"" },
    choices: [
      { id: "stay", price: [{ v: "hurt", n: 8 }], gain: [{ v: "gold", n: 50 }] },
      { id: "plug", price: [{ v: "hurt", n: 5 }], gain: [{ v: "card", id: "treadmill" }] },
    ],
  },
  club: {
    says: "He owns a club, and looks past you for somebody better. There is nobody else in the elevator.",
    named: { past: "Look past him too", know: "Say that you know everybody" },
    then: { past: "He turns round to see who it is. It takes him four floors.", know: "He gives you the plan of the tables. You may sit where you like." },
    choices: [
      { id: "past", price: [], gain: [{ v: "heal", n: 9 }] },
      { id: "know", price: [{ v: "hurt", n: 6 }], gain: [{ v: "card", id: "seating" }] },
    ],
  },
};
