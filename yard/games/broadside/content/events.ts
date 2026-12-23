// The thirty-five roadside stops, as data, in the order of docs/yard/broadside/world/bible.md, section 5. Every choice
// has a price and a gain, both in verbs, so both are seen before it is chosen. A fight is a price too: its gain comes
// when it is won. `next` is how the next fight begins; `promise` names the stop that comes first on the next road, and
// that one has `after`. The bible's numbers are for a hull of 40; here it is 70, so hull costs and mends 1.75 times as much.

import type { Happening } from "../../../packages/run/src/types.ts";
import type { RunUse } from "./verbs.ts";

const HURRY = { v: "next", how: "noBrakes" } as const;
const WAITED = { v: "next", how: "cold" } as const;
const TAILED = { v: "next", how: "tailed" } as const;
const LOST = { v: "next", how: "wrongWay" } as const;
const SEEN = { v: "next", how: "seen" } as const;
const TICKET = { v: "card", id: "ballast" } as const;
const FIGHT = { v: "fight", rank: "fight" } as const;
const ALL = { v: "mend", share: 1 } as const;

export const EVENTS = {
  // Side Streets.
  armchair: {
    acts: [1],
    choices: [
      { id: "roof", price: [{ v: "healthMax", n: -8 }], gain: [{ v: "gain", id: "chair" }] },
      { id: "sell", price: [SEEN], gain: [{ v: "gold", n: 45 }] },
    ],
  },
  junkyard: {
    acts: [1],
    choices: [
      { id: "press", price: [{ v: "hurt", n: 20 }], gain: [{ v: "card", id: "loader", up: 1 }] },
      { id: "buy", price: [{ v: "pay", n: 90 }], gain: [{ v: "gain", id: "gunner" }] },
      { id: "take", price: [TICKET], gain: [{ v: "gain", id: "gunner" }] },
    ],
  },
  parking: {
    acts: [1],
    choices: [
      { id: "slowly", price: [WAITED], gain: [{ v: "card", id: "spill", up: 1 }] },
      { id: "shove", price: [FIGHT], gain: [{ v: "card", id: "blast", up: 1 }] },
      { id: "sidewalk", price: [TICKET], gain: [{ v: "gold", n: 65 }] },
    ],
  },
  yardSale: {
    acts: [1],
    choices: [
      { id: "torpedoes", price: [{ v: "pay", n: 10 }, { v: "healthMax", n: -7 }], gain: [{ v: "draft", rarity: "uncommon" }] },
      { id: "sell", price: [WAITED], gain: [{ v: "remove", n: 1 }, { v: "gold", n: 20 }] },
    ],
  },
  roundabout: {
    acts: [1],
    choices: [
      { id: "lead", price: [LOST], gain: [{ v: "gold", n: 45 }] },
      { id: "around", price: [TAILED], gain: [{ v: "card", id: "tally", up: 1 }] },
    ],
  },
  lemonade: {
    acts: [1],
    choices: [
      { id: "cup", price: [{ v: "pay", n: 10 }], gain: [{ v: "heal", n: 9 }] },
      { id: "half", price: [{ v: "pay", n: 50 }], gain: [{ v: "promise", id: "lemonadeTwo" }] },
      { id: "wash", price: [WAITED], gain: [{ v: "gold", n: 30 }] },
    ],
  },
  tugboats: {
    acts: [1],
    choices: [
      { id: "wait", price: [TAILED], gain: [{ v: "promise", id: "tugboatsTwo" }] },
      { id: "wall", price: [{ v: "hurt", n: 12 }], gain: [{ v: "card", id: "cross", up: 1 }] },
    ],
  },
  bag: {
    acts: [1],
    choices: [
      { id: "trunk", price: [{ v: "card", id: "bag" }], gain: [{ v: "promise", id: "bagTwo" }] },
      { id: "look", price: [{ v: "hurt", n: 12 }], gain: [{ v: "gold", n: 60 }] },
    ],
  },
  envelope: {
    acts: [1],
    choices: [
      { id: "lap", price: [HURRY], gain: [{ v: "promise", id: "letter" }] },
      { id: "tell", price: [{ v: "hurt", n: 12 }], gain: [{ v: "upgrade", n: 1 }] },
    ],
  },

  // Any road.
  ride: {
    choices: [
      { id: "front", price: [LOST], gain: [{ v: "card", id: "wait", up: 1 }] },
      { id: "roof", price: [SEEN], gain: [{ v: "draft", rarity: "uncommon" }] },
    ],
  },
  carwash: {
    choices: [
      { id: "wash", price: [{ v: "pay", n: 30 }], gain: [{ v: "heal", n: 24 }] },
      { id: "twice", price: [{ v: "hurt", n: 14 }], gain: [{ v: "remove", n: 1 }] },
      { id: "sneak", price: [TICKET], gain: [ALL] },
    ],
  },
  breakdown: {
    choices: [
      { id: "yes", price: [{ v: "hurt", n: 14 }], gain: [{ v: "card", id: "flash", up: 1 }] },
      { id: "no", price: [WAITED], gain: [{ v: "heal", n: 21 }] },
      { id: "sell", price: [{ v: "healthMax", n: -8 }], gain: [{ v: "gold", n: 65 }] },
    ],
  },
  dog: {
    choices: [
      { id: "honk", price: [SEEN], gain: [{ v: "card", id: "answer", up: 1 }] },
      { id: "wait", price: [WAITED], gain: [{ v: "gold", n: 45 }] },
      { id: "take", price: [TICKET], gain: [{ v: "gain", id: "dog" }] },
    ],
  },

  // The Freeway.
  witness: {
    acts: [2],
    choices: [
      { id: "point", price: [FIGHT], gain: [{ v: "gold", n: 45 }] },
      { id: "own", price: [TICKET], gain: [{ v: "gold", n: 80 }] },
    ],
  },
  insurance: {
    acts: [2],
    choices: [
      { id: "buy", price: [{ v: "pay", n: 40 }], gain: [{ v: "card", id: "tip", up: 1 }] },
      { id: "fire", price: [{ v: "hurt", n: 16 }], gain: [{ v: "gold", n: 60 }] },
      { id: "week", price: [WAITED], gain: [{ v: "gold", n: 40 }] },
    ],
  },
  jam: {
    acts: [2],
    choices: [
      { id: "chair", price: [WAITED], gain: [{ v: "heal", n: 24 }] },
      { id: "armor", price: [{ v: "healthMax", n: -8 }], gain: [{ v: "gold", n: 70 }] },
      { id: "honk", price: [TICKET], gain: [{ v: "card", id: "drill", up: 1 }] },
    ],
  },
  roadwork: {
    acts: [2],
    choices: [
      { id: "dig", price: [{ v: "hurt", n: 16 }], gain: [{ v: "card", id: "cones", up: 1 }] },
      { id: "watch", price: [TAILED], gain: [{ v: "gold", n: 45 }] },
      { id: "cone", price: [TICKET], gain: [{ v: "gain", id: "cone" }] },
    ],
  },
  drivethrough: {
    acts: [2],
    choices: [
      { id: "fries", price: [{ v: "pay", n: 35 }], gain: [{ v: "heal", n: 28 }] },
      { id: "steal", price: [FIGHT], gain: [{ v: "gain", id: "toy" }] },
    ],
  },
  oldTicket: {
    acts: [2],
    choices: [
      { id: "take", price: [{ v: "card", id: "yellow" }], gain: [{ v: "promise", id: "beach" }] },
      { id: "lunch", price: [WAITED], gain: [{ v: "heal", n: 24 }] },
    ],
  },
  newlyweds: {
    acts: [2],
    choices: [
      { id: "let", price: [TAILED], gain: [{ v: "promise", id: "newlywedsTwo" }] },
      { id: "first", price: [{ v: "hurt", n: 12 }], gain: [{ v: "card", id: "prow", up: 1 }] },
    ],
  },
  break: {
    acts: [2],
    choices: [
      { id: "far", price: [HURRY], gain: [{ v: "promise", id: "sea" }] },
      { id: "watch", price: [WAITED], gain: [{ v: "gold", n: 45 }] },
    ],
  },
  postcard: {
    acts: [2],
    choices: [
      { id: "stamp", price: [{ v: "pay", n: 20 }], gain: [{ v: "promise", id: "house" }] },
      { id: "race", price: [HURRY], gain: [{ v: "card", id: "sail", up: 1 }] },
    ],
  },
  lemonadeTwo: {
    acts: [2],
    after: "lemonade",
    choices: [
      { id: "coins", price: [TICKET], gain: [{ v: "gold", n: 150 }] },
      { id: "lemonade", price: [TAILED], gain: [ALL] },
    ],
  },
  tugboatsTwo: {
    acts: [2],
    after: "tugboats",
    choices: [
      { id: "rope", price: [{ v: "hurt", n: 10 }], gain: [{ v: "gain", id: "rudder" }] },
      { id: "push", price: [HURRY], gain: [{ v: "card", id: "hook", up: 1 }] },
    ],
  },
  bagTwo: {
    acts: [2],
    after: "bag",
    choices: [
      { id: "give", price: [TAILED], gain: [{ v: "lose", id: "bag" }, { v: "gain", id: "otherBag" }] },
      { id: "ask", price: [{ v: "hurt", n: 17 }], gain: [{ v: "lose", id: "bag" }, { v: "draft", rarity: "rare" }] },
    ],
  },
  letter: {
    acts: [2],
    after: "envelope",
    choices: [
      { id: "sal", price: [{ v: "hurt", n: 16 }], gain: [{ v: "upgrade", n: 2 }] },
      { id: "bank", price: [WAITED], gain: [{ v: "gold", n: 70 }] },
    ],
  },

  // The Coast Road.
  whiteShip: {
    acts: [3],
    choices: [
      { id: "gas", price: [{ v: "pay", n: 45 }], gain: [{ v: "salvage" }] },
      { id: "ornament", price: [TICKET], gain: [{ v: "gain", id: "ornament" }] },
    ],
  },
  parkingLot: {
    acts: [3],
    choices: [
      { id: "four", price: [FIGHT], gain: [{ v: "card", id: "slow", up: 1 }] },
      { id: "one", price: [WAITED], gain: [{ v: "heal", n: 28 }] },
    ],
  },
  shed: {
    acts: [3],
    choices: [
      { id: "read", price: [WAITED], gain: [{ v: "upgrade", n: 1 }] },
      { id: "papers", price: [{ v: "healthMax", n: -8 }], gain: [{ v: "gain", id: "papers" }] },
      { id: "tear", price: [{ v: "hurt", n: 17 }], gain: [{ v: "remove", n: 2 }] },
    ],
  },
  microphone: {
    acts: [3],
    choices: [
      { id: "jo", price: [SEEN], gain: [{ v: "remove", n: 1 }] },
      { id: "moose", price: [{ v: "hurt", n: 10 }], gain: [{ v: "next", how: "deaf" }] },
      { id: "take", price: [TICKET], gain: [{ v: "gain", id: "microphone" }] },
    ],
  },
  telescope: {
    acts: [3],
    choices: [
      { id: "lights", price: [TAILED], gain: [{ v: "card", id: "chain", up: 1 }] },
      { id: "look", price: [{ v: "pay", n: 25 }], gain: [{ v: "card", id: "lookout", up: 1 }] },
    ],
  },
  beach: {
    acts: [3],
    after: "oldTicket",
    choices: [
      { id: "windshield", price: [HURRY], gain: [{ v: "lose", id: "yellow" }, { v: "next", how: "late" }] },
      { id: "picnic", price: [{ v: "stays", id: "yellow" }], gain: [ALL] },
    ],
  },
  newlywedsTwo: {
    acts: [3],
    after: "newlyweds",
    choices: [
      { id: "toaster", price: [{ v: "healthMax", n: -7 }], gain: [{ v: "gain", id: "rack" }] },
      { id: "open", price: [WAITED], gain: [{ v: "draft", rarity: "rare" }] },
    ],
  },
  sea: {
    acts: [3],
    after: "break",
    choices: [
      { id: "drive", price: [{ v: "hurt", n: 12 }], gain: [{ v: "card", id: "skid", up: 1 }] },
      { id: "stay", price: [WAITED], gain: [ALL] },
    ],
  },
  house: {
    acts: [3],
    after: "postcard",
    choices: [
      { id: "tea", price: [WAITED], gain: [ALL] },
      { id: "cups", price: [TICKET], gain: [{ v: "gain", id: "cups" }] },
    ],
  },
} as const satisfies Record<string, Happening<RunUse>>;
