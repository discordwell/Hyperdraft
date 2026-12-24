// The new events, each whole in itself: nobody in them comes back (asked for so, 2026-12-24). What stands at the head of `signals.ts` holds here as well.
// Look first at what there is at the gate of a city under siege, and already funny, strange or frightening; then say what you do about it with your hands. The reasons: story/REASONS.md.
// An event of several pages: a choice leads to them (`leads`, `risk`), and each says whose page it is (`inside`). The first answer of such a page is what the choice before it promises, in the same numbers.

import type { Signal } from "./signals.ts";

export const NEW_TALES = {
  // The Approach.
  bet: {
    acts: [1],
    picture: "A Raider with all four engines burning, and one of your hands shut round its bow.",
    says: ["A Melk crew bets that no hand of yours can hold their ship for two days.", "The stronger the hand, the more they put up."],
    choices: [
      { id: "hold", label: "Hold their ship with one hand", price: [{ v: "away", days: 2, whose: "chosen" }], gain: [{ v: "wins", per: 2 }] },
      { id: "lose", label: "Let them win, and hear them boast", price: [{ v: "pay", n: 1 }], gain: [{ v: "know", what: "weak" }] },
    ],
  },
  gangs: {
    acts: [1],
    picture: "A Slick and a Boarder locked together in front of you, and neither looks at you.",
    says: ["Two Melk gangs have found you at the same time.", "They have begun to fight over who may rob you."],
    choices: [
      { id: "slick", label: "Hold the Slick for the other gang", price: [{ v: "hurt", n: 6 }], gain: [{ v: "wreck", foes: ["greaser"] }] },
      { id: "boarder", label: "Hold the Boarder for the other gang", price: [{ v: "hurt", n: 6 }], gain: [{ v: "wreck", foes: ["limpet"] }] },
      { id: "wait", label: "Wait a day; pick up what falls off", price: [{ v: "days", n: 1 }], gain: [{ v: "containers", n: 2 }] },
    ],
  },
  sprout: {
    acts: [1],
    picture: "One of your containers, burst open, and a new arm out of it that holds on to your side.",
    says: ["One of your containers got too warm, and what was in it has grown into an arm.", "It has taken hold of you."],
    choices: [
      { id: "grow", label: "Let it grow on to you", price: [{ v: "pay", n: 1 }], gain: [{ v: "parts", family: "grown", rarity: null, n: 1 }] },
      { id: "eat", label: "Eat it", price: [{ v: "pay", n: 1 }], gain: [{ v: "heal", n: 16 }] },
    ],
  },
  hisPiece: {
    acts: [1, 2],
    needs: "taken",
    picture: "Somebody in a small open craft, pointing at the piece of a warship that has grown into you.",
    says: ["The captain of a ship you broke has come to you alone.", "He wants back the piece of it that you wear."],
    choices: [
      { id: "sell", label: "Sell it back to him", price: [{ v: "giveBack" }], gain: [{ v: "containers", n: 4 }] },
      { id: "swap", label: "Swap it for one he has brought", price: [{ v: "giveBack" }], gain: [{ v: "parts", family: "taken", rarity: "uncommon" }] },
      { id: "learn", label: "Pay him to show you its use", price: [{ v: "pay", n: 1 }, { v: "days", n: 1 }], gain: [{ v: "further", taken: true }] },
    ],
  },
  bait: {
    acts: [1],
    picture: "Four stacks of cargo adrift, close together, with nobody near them.",
    says: ["The Melk have set four stacks of cargo adrift as bait.", "One of the four blows up when it is moved."],
    choices: [{ id: "pull", label: "Pull one of the four out", price: [{ v: "risk", to: "baitBlast", of: 4 }], gain: [{ v: "leads", to: ["baitOne"] }] }],
  },
  baitOne: {
    inside: "bait",
    picture: "One stack in your hand, and three still adrift.",
    says: ["Two containers are out.", "One of the three stacks that are left blows up."],
    choices: [
      { id: "go", label: "Go, with what is out", must: true, price: [], gain: [{ v: "containers", n: 2 }] },
      { id: "pull", label: "Pull another one out", price: [{ v: "risk", to: "baitBlast", of: 3 }], gain: [{ v: "leads", to: ["baitTwo"] }] },
    ],
  },
  baitTwo: {
    inside: "bait",
    picture: "Two stacks in your hands, and two still adrift.",
    says: ["Two containers and a cold store full of blood are out.", "One of the two stacks that are left blows up."],
    choices: [
      { id: "go", label: "Go, with what is out", must: true, price: [], gain: [{ v: "containers", n: 2 }, { v: "heal", n: 14 }] },
      { id: "pull", label: "Pull another one out", price: [{ v: "risk", to: "baitBlast", of: 2 }], gain: [{ v: "leads", to: ["baitAll"] }] },
    ],
  },
  baitAll: {
    inside: "bait",
    picture: "Three stacks in your hands, and the last one alone behind you.",
    says: ["All three good stacks are out, and the last had weapons in it.", "Only the one that blows up is left."],
    choices: [{ id: "take", label: "Take it all", must: true, price: [], gain: [{ v: "containers", n: 2 }, { v: "heal", n: 14 }, { v: "parts", family: "taken", rarity: "rare" }] }],
  },
  baitBlast: {
    inside: "bait",
    picture: "Your open hand, burnt, and pieces of cargo flying off on every side.",
    says: ["It was the one that blows up.", "Whatever you had pulled out went with it."],
    choices: [{ id: "let", label: "Let go", must: true, price: [{ v: "hurt", n: 10 }], gain: [] }],
  },
} as const satisfies Record<string, Signal>
