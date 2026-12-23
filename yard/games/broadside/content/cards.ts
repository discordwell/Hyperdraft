// The cards, as data. `cost` is the room a card takes in a side; `wheel` is what it gives at the wheel instead: a
// sharper turn or more speed. `job` says what a card does that no other card does. The one tune-up of each changes what
// it multiplies, or a condition of it.

import type { Card } from "../../../packages/run/src/types.ts";
import type { AnyUse } from "./verbs.ts";

type C = Card<AnyUse> & { readonly wheel?: "turn" | "thrust" };

export const STARTER = ["gun", "gun", "gun", "gun", "gun", "blast", "plate", "plate", "plate", "pot"] as const;

export const CARDS = {
  gun: { rarity: "starter", build: "starter", job: "the plain honk that everything else is measured by", cost: 1, wheel: "turn", does: [{ v: "hit", n: 4 }], up: [{ does: [{ v: "hit", n: 4 }, { v: "near", times: 4 }] }] },
  blast: { rarity: "starter", build: "starter", job: "moves a ship, and with it the course and the guns it had planned", cost: 1, wheel: "turn", does: [{ v: "hit", n: 1 }, { v: "push", n: 3 }], up: [{ does: [{ v: "hit", n: 1 }, { v: "push", n: 3 }, { v: "crash", times: 3 }] }] },
  plate: { rarity: "starter", build: "starter", job: "takes hits for the hull, and fills a place", cost: 1, wheel: "thrust", does: [{ v: "bumper", n: 6 }], up: [{ does: [{ v: "bumper", n: 6 }, { v: "grow", n: 3 }] }] },
  pot: { rarity: "starter", build: "starter", job: "harm that comes later and without you", cost: 1, wheel: "thrust", does: [{ v: "burn", n: 4 }], up: [{ does: [{ v: "burn", n: 4 }, { v: "spread", n: 3 }] }] },

  twin: { rarity: "common", build: "guns", job: "small honks: gains twice from everything that makes a honk louder", cost: 1, wheel: "turn", does: [{ v: "hit", n: 3, times: 2 }], up: [{ does: [{ v: "hit", n: 3, times: 3 }] }] },
  tally: { rarity: "common", build: "guns", job: "pays for the length of the line, the last ship most", cost: 1, wheel: "turn", does: [{ v: "hit", n: 2 }, { v: "tally", n: 4 }], up: [{ does: [{ v: "hit", n: 2 }, { v: "tally", n: 4 }, { v: "over" }] }] },
  wait: { rarity: "common", build: "guns", job: "pays for not honking yet", cost: 1, wheel: "thrust", does: [{ v: "hit", n: 3 }, { v: "wait", n: 4 }], up: [{ does: [{ v: "hit", n: 3 }, { v: "wait", n: 4 }, { v: "through", all: true }] }] },
  drill: { rarity: "uncommon", build: "guns", job: "grows every honk for good, by hits", cost: 1, wheel: "thrust", does: [{ v: "hit", n: 2 }, { v: "drill", n: 1 }], up: [{ does: [{ v: "hit", n: 2, times: 2 }, { v: "drill", n: 1 }] }] },
  cross: { rarity: "uncommon", build: "guns", job: "pays for driving between two", cost: 1, wheel: "turn", does: [{ v: "hit", n: 5 }, { v: "again" }], up: [{ does: [{ v: "hit", n: 5 }, { v: "again", always: true }] }] },
  long: { rarity: "uncommon", build: "guns", job: "reach: a side bears where nothing else would", cost: 2, wheel: "turn", does: [{ v: "hit", n: 6 }, { v: "far" }], up: [{ cost: 1 }] },
  through: { rarity: "common", build: "guns", job: "pays for what is behind the ship you hit", cost: 1, wheel: "thrust", does: [{ v: "hit", n: 5 }, { v: "through" }], up: [{ does: [{ v: "hit", n: 5 }, { v: "through", all: true }] }] },
  full: { rarity: "uncommon", build: "guns", job: "pays for a full ship, whatever it is full of", cost: 1, wheel: "turn", does: [{ v: "full", n: 2, alone: true }], up: [{ does: [{ v: "aboard", n: 2, alone: true }] }] },
  hold: { rarity: "uncommon", build: "guns", job: "gives up a turn of a side for one enormous one", cost: 1, wheel: "turn", does: [{ v: "hit", n: 4 }, { v: "hold" }], up: [{ does: [{ v: "hit", n: 4 }, { v: "hold", alone: true }] }] },
  blind: { rarity: "common", build: "guns", job: "pays for the side they cannot honk from: before them, behind them, or silenced", cost: 1, wheel: "turn", does: [{ v: "hit", n: 5 }, { v: "blind", times: 2 }], up: [{ does: [{ v: "hit", n: 5 }, { v: "blind", times: 3 }] }] },
  grudge: { rarity: "common", build: "guns", job: "pays for meeting the same ship again and again", cost: 1, wheel: "thrust", does: [{ v: "hit", n: 3 }, { v: "met", n: 3 }], up: [{ does: [{ v: "hit", n: 3 }, { v: "passes", n: 2 }] }] },
  echo: { rarity: "uncommon", build: "guns", job: "is whatever the card before it is", cost: 1, wheel: "turn", does: [{ v: "echo" }], up: [{ does: [{ v: "echo", times: 2 }] }] },
  over: { rarity: "uncommon", build: "guns", job: "lets nothing go to waste when a honk is far too big", cost: 1, wheel: "thrust", does: [{ v: "hit", n: 6 }, { v: "over" }], up: [{ does: [{ v: "hit", n: 6 }, { v: "over", side: true }] }] },
  rear: { rarity: "common", build: "guns", job: "makes the back a gun: drive past, or away", cost: 1, wheel: "thrust", does: [{ v: "hit", n: 7 }, { v: "rear" }], up: [{ does: [{ v: "hit", n: 7 }, { v: "rear" }, { v: "push", n: 4 }] }] },
  hello: { rarity: "common", build: "guns", job: "pays for being the first to hurt a ship", cost: 1, wheel: "turn", does: [{ v: "hit", n: 4 }, { v: "hello", times: 3 }], up: [{ does: [{ v: "hit", n: 4 }, { v: "hello", times: 3, side: true }] }] },
  parts: { rarity: "common", build: "guns", job: "makes the last blow worth cards", cost: 1, wheel: "thrust", does: [{ v: "hit", n: 5 }, { v: "parts", n: 2 }], up: [{ does: [{ v: "hit", n: 5 }, { v: "parts", n: 2, back: true }] }] },
  blare: { rarity: "common", build: "guns", job: "spends a card to make one drive loud", cost: 1, wheel: "turn", does: [{ v: "hit", n: 3 }, { v: "wheel", does: [{ v: "blare", n: 2 }] }], up: [{ does: [{ v: "hit", n: 3 }, { v: "wheel", does: [{ v: "blare", n: 1, hand: true }] }] }] },
  record: { rarity: "uncommon", build: "guns", job: "is proud of every ticket", cost: 1, wheel: "turn", does: [{ v: "hit", n: 4 }, { v: "duds", n: 5 }], up: [{ does: [{ v: "hit", n: 4 }, { v: "duds", n: 5 }, { v: "wrecks", n: 5 }] }] },
  loader: { rarity: "rare", build: "guns", job: "gives up a place to keep the others full", cost: 1, wheel: "thrust", does: [{ v: "reload" }], up: [{ does: [{ v: "reload", both: true }] }] },

  kindle: { rarity: "common", build: "mines", job: "burns the more the more ships burn", cost: 1, wheel: "thrust", does: [{ v: "burn", n: 3 }, { v: "kindle", n: 2 }], up: [{ does: [{ v: "burn", n: 3 }, { v: "spread", n: 3 }, { v: "kindle", n: 2 }] }] },
  cones: { rarity: "common", build: "mines", job: "fills the road, the more the longer the drive, and it waits there", cost: 1, wheel: "thrust", does: [{ v: "cones", n: 8, every: 2 }], up: [{ does: [{ v: "cones", n: 8, every: 1 }] }] },
  haze: { rarity: "common", build: "mines", job: "makes a fire on a driver a shield for you", cost: 1, wheel: "thrust", does: [{ v: "haze" }], up: [{ does: [{ v: "haze" }, { v: "glare", n: 2 }] }] },
  slick: { rarity: "common", build: "mines", job: "a crash in their turn, and the end of the course they had shown", cost: 1, wheel: "turn", does: [{ v: "slick", n: 4 }], up: [{ does: [{ v: "slick", n: 4 }, { v: "lasts" }] }] },
  bump: { rarity: "common", build: "mines", job: "turns their own speed on them", cost: 1, wheel: "turn", does: [{ v: "speed", n: 2, alone: true }], up: [{ does: [{ v: "speed", n: 2, alone: true }, { v: "halt" }] }] },
  fuel: { rarity: "uncommon", build: "mines", job: "makes every crash a fire", cost: 1, wheel: "thrust", does: [{ v: "fuel", n: 3 }], up: [{ does: [{ v: "fuel", n: 3, wide: true }] }] },
  litter: { rarity: "uncommon", build: "mines", job: "makes the cards you could not use, tickets too, into things on the road", cost: 1, wheel: "turn", does: [{ v: "litter", n: 6 }], up: [{ does: [{ v: "litter", n: 6, wheel: true }] }] },
  sweep: { rarity: "uncommon", build: "mines", job: "turns cones on the road, yours and theirs, into one honk", cost: 1, wheel: "turn", does: [{ v: "sweep" }], up: [{ does: [{ v: "sweep", past: true }] }] },
  fuse: { rarity: "uncommon", build: "mines", job: "makes a fire of whatever makes honks louder", cost: 1, wheel: "turn", does: [{ v: "hit", n: 2 }, { v: "fuse" }], up: [{ does: [{ v: "hit", n: 2, times: 2 }, { v: "fuse" }] }] },
  tar: { rarity: "common", build: "mines", job: "holds a ship now to break it next turn", cost: 1, wheel: "turn", does: [{ v: "tar", times: 2 }], up: [{ does: [{ v: "tar", times: 3 }] }] },
  bellows: { rarity: "uncommon", build: "mines", job: "multiplies a burn", cost: 1, wheel: "thrust", does: [{ v: "bellows", times: 2 }], up: [{ does: [{ v: "bellows", times: 3 }] }] },
  flash: { rarity: "uncommon", build: "mines", job: "turns a burn into harm now", cost: 1, wheel: "turn", does: [{ v: "flash" }], up: [{ does: [{ v: "flash", times: 2 }] }] },
  smoke: { rarity: "uncommon", build: "mines", job: "makes the way you came a wall to hide behind", cost: 1, wheel: "turn", does: [{ v: "smoke" }], up: [{ does: [{ v: "smoke" }, { v: "burn", n: 4 }] }] },
  slow: { rarity: "rare", build: "mines", job: "makes every drive a wall for the rest of the fight", cost: 1, wheel: "turn", does: [{ v: "keep" }], up: [{ does: [{ v: "keep", wide: true }] }] },

  wheel: { rarity: "common", build: "helm", job: "pays for meeting them late in a long drive", cost: 1, wheel: "thrust", does: [{ v: "run" }], up: [{ does: [{ v: "run", times: 2 }] }] },
  spill: { rarity: "common", build: "helm", job: "turns steering into honking", cost: 1, wheel: "turn", does: [{ v: "hit", n: 2 }, { v: "spill", n: 3 }], up: [{ does: [{ v: "hit", n: 2 }, { v: "spill", n: 3 }, { v: "again" }] }] },
  decoy: { rarity: "common", build: "helm", job: "says where they aim: be somewhere else, or be there on purpose", cost: 1, wheel: "turn", does: [{ v: "hit", n: 3 }, { v: "wheel", does: [{ v: "decoy" }] }], up: [{ does: [{ v: "hit", n: 3 }, { v: "wheel", does: [{ v: "decoy" }, { v: "draw", n: 1 }] }] }] },
  recall: { rarity: "common", build: "helm", job: "gives another card both of its uses in one turn", cost: 1, wheel: "turn", does: [{ v: "wheel", does: [{ v: "recall", n: 1 }] }], up: [{ does: [{ v: "wheel", does: [{ v: "recall", n: 2 }] }] }] },
  renew: { rarity: "uncommon", build: "helm", job: "makes the examiner's item a thing to live from", cost: 1, wheel: "thrust", does: [{ v: "wheel", does: [{ v: "renew" }] }, { v: "once" }], up: [{ does: [{ v: "wheel", does: [{ v: "renew" }, { v: "draw", n: 1 }] }] }] },
  floor: { rarity: "common", build: "helm", job: "the longest straight line, and no steering", cost: 1, wheel: "thrust", does: [{ v: "burn", n: 3 }, { v: "wheel", does: [{ v: "gas", n: 2 }, { v: "straight" }] }], up: [{ does: [{ v: "burn", n: 3 }, { v: "wheel", does: [{ v: "gas", n: 2 }, { v: "straight" }, { v: "skid" }] }] }] },
  short: { rarity: "common", build: "helm", job: "pays for driving little: the first ship of a drive takes it all", cost: 1, wheel: "thrust", does: [{ v: "hit", n: 12 }, { v: "brake", n: -2 }], up: [{ does: [{ v: "hit", n: 12 }, { v: "brake", n: -2 }, { v: "halt" }] }] },
  donut: { rarity: "common", build: "helm", job: "pays for the bend of your course", cost: 1, wheel: "turn", does: [{ v: "donut", n: 8, alone: true }], up: [{ does: [{ v: "donut", n: 8, alone: true }, { v: "wheel", does: [{ v: "bend", n: 1 }] }] }] },
  about: { rarity: "common", build: "helm", job: "turns your left into your right, and what is behind you into what is ahead", cost: 1, wheel: "turn", does: [{ v: "wheel", does: [{ v: "about" }] }], up: [{ does: [{ v: "wheel", does: [{ v: "about", keeps: true }] }] }] },
  plow: { rarity: "uncommon", build: "helm", job: "a crash is not the end of a drive", cost: 1, wheel: "thrust", does: [{ v: "plow" }], up: [{ does: [{ v: "plow", cards: true }] }] },
  zone: { rarity: "common", build: "helm", job: "cuts every course they had shown in half", cost: 1, wheel: "turn", does: [{ v: "wheel", does: [{ v: "zone" }] }], up: [{ does: [{ v: "wheel", does: [{ v: "zone" }, { v: "bend", n: 2 }] }] }] },
  hang: { rarity: "uncommon", build: "helm", job: "gets faster for good by driving through the thick of them", cost: 1, wheel: "thrust", does: [{ v: "hang" }], up: [{ does: [{ v: "hang", loud: true }] }] },
  prow: { rarity: "uncommon", build: "helm", job: "makes driving into a ship a weapon", cost: 1, wheel: "thrust", does: [{ v: "prow", times: 2 }], up: [{ does: [{ v: "prow", times: 3 }] }] },
  sail: { rarity: "uncommon", build: "helm", job: "raises the top of every drive to come", cost: 1, wheel: "thrust", does: [{ v: "wheel", does: [{ v: "top", n: 2 }] }, { v: "once" }], up: [{ does: [{ v: "wheel", does: [{ v: "top", n: 2 }, { v: "gas", n: 1 }] }] }] },
  skid: { rarity: "uncommon", build: "helm", job: "parts where you face from where you go", cost: 1, wheel: "turn", does: [{ v: "wheel", does: [{ v: "skid" }] }], up: [{ does: [{ v: "wheel", does: [{ v: "skid" }, { v: "draw", n: 1 }] }] }] },
  back: { rarity: "rare", build: "helm", job: "passes every ship twice, once on each side", cost: 1, wheel: "turn", does: [{ v: "wheel", does: [{ v: "back" }] }], up: [{ does: [{ v: "wheel", does: [{ v: "back" }, { v: "gas", n: 2 }] }] }] },

  hook: { rarity: "common", build: "guard", job: "puts a ship where you end: into a burn, or before its friends' guns", cost: 1, wheel: "thrust", does: [{ v: "tow" }], up: [{ does: [{ v: "tow", all: true }] }] },
  chain: { rarity: "common", build: "guard", job: "silences guns by where they are struck", cost: 1, wheel: "turn", does: [{ v: "hit", n: 2 }, { v: "mute" }], up: [{ does: [{ v: "hit", n: 2 }, { v: "mute", all: true }] }] },
  lookout: { rarity: "common", build: "helm", job: "cards for a card, and still a turn of the wheel", cost: 1, wheel: "turn", does: [{ v: "wheel", does: [{ v: "draw", n: 2 }] }], up: [{ does: [{ v: "wheel", does: [{ v: "draw", n: 2 }, { v: "bend", n: 1 }] }] }] },
  sledge: { rarity: "common", build: "guard", job: "shoves where you drive, so that you choose what it hits", cost: 2, wheel: "thrust", does: [{ v: "hit", n: 2 }, { v: "along", n: 6 }], up: [{ cost: 1 }] },
  spin: { rarity: "common", build: "guard", job: "sends a driver's course and its honks the other way, at its friends", cost: 1, wheel: "turn", does: [{ v: "hit", n: 2 }, { v: "spin" }], up: [{ does: [{ v: "hit", n: 2 }, { v: "spin", all: true }] }] },
  dare: { rarity: "common", build: "guard", job: "hits for being aimed at, and the more the better", cost: 1, wheel: "thrust", does: [{ v: "hit", n: 2 }, { v: "dare", n: 4 }], up: [{ does: [{ v: "hit", n: 2, times: 2 }, { v: "dare", n: 4 }] }] },
  stare: { rarity: "common", build: "guard", job: "pays for stopping where they aim", cost: 1, wheel: "turn", does: [{ v: "wheel", does: [{ v: "stare", n: 1 }] }], up: [{ does: [{ v: "wheel", does: [{ v: "stare", n: 1 }, { v: "blare", n: 2 }] }] }] },
  pile: { rarity: "uncommon", build: "guard", job: "grows every crash for good, by crashes", cost: 1, wheel: "thrust", does: [{ v: "push", n: 2 }, { v: "pile", n: 1 }], up: [{ does: [{ v: "push", n: 2 }, { v: "pile", n: 1 }, { v: "crash", times: 2 }] }] },
  save: { rarity: "uncommon", build: "guard", job: "turns what a bumper takes into the next honk", cost: 1, wheel: "thrust", does: [{ v: "save" }], up: [{ does: [{ v: "save", times: 2 }] }] },
  burst: { rarity: "uncommon", build: "guard", job: "makes the middle of a crowd the place to end", cost: 1, wheel: "turn", does: [{ v: "burst", n: 4 }], up: [{ does: [{ v: "burst", n: 4 }, { v: "ditch", all: true }] }] },
  taste: { rarity: "uncommon", build: "guard", job: "is as strong as what it is honked at", cost: 2, wheel: "turn", does: [{ v: "taste", n: 1, alone: true }], up: [{ does: [{ v: "tastes", n: 1, alone: true }] }] },
  feud: { rarity: "rare", build: "guard", job: "makes their honks at each other the best guns you have", cost: 1, wheel: "turn", does: [{ v: "feud", times: 2 }], up: [{ does: [{ v: "feud", times: 3 }] }] },
  ditch: { rarity: "common", build: "guard", job: "takes a driver's turn away, near the edge of the road", cost: 1, wheel: "thrust", does: [{ v: "push", n: 4 }, { v: "ditch" }], up: [{ does: [{ v: "push", n: 4 }, { v: "ditch", all: true }] }] },
  wide: { rarity: "common", build: "guard", job: "shoves with the bend of your course", cost: 1, wheel: "turn", does: [{ v: "hit", n: 2 }, { v: "sling", n: 5 }], up: [{ does: [{ v: "hit", n: 2 }, { v: "sling", n: 5 }, { v: "spin" }] }] },
  witness: { rarity: "uncommon", build: "guard", job: "makes their crashes your cards", cost: 1, wheel: "turn", does: [{ v: "witness" }], up: [{ does: [{ v: "witness", all: true }] }] },
  seat: { rarity: "rare", build: "guard", job: "grows every honk for good, by staying where they aim", cost: 1, wheel: "turn", does: [{ v: "seat" }], up: [{ does: [{ v: "seat", each: true }] }] },
  heavy: { rarity: "rare", build: "guard", job: "makes every shove in the deck a crash", cost: 1, wheel: "thrust", does: [{ v: "heavy", n: 3 }], up: [{ does: [{ v: "heavy", n: 3 }, { v: "nudge", n: 1 }] }] },
  answer: { rarity: "uncommon", build: "guard", job: "makes being hit a way to honk", cost: 1, wheel: "thrust", does: [{ v: "answer" }], up: [{ does: [{ v: "answer", times: 2 }] }] },
  tip: { rarity: "rare", build: "guns", job: "a honk that earns, for the whole test", cost: 1, wheel: "thrust", does: [{ v: "hit", n: 8 }, { v: "gold", n: 6 }, { v: "once" }], up: [{ does: [{ v: "hit", n: 8 }, { v: "gold", n: 12 }, { v: "once" }] }] },

  leak: { rarity: "curse", build: "curse", job: "hurts while it is in hand", cost: null, does: [{ v: "leak", n: 2 }], up: [] },
  ballast: { rarity: "curse", build: "curse", job: "takes a place in the hand", cost: null, does: [], up: [] },
  bag: { rarity: "curse", build: "curse", job: "is kept for somebody who comes back for it", cost: null, does: [], up: [], bound: true },
  yellow: { rarity: "curse", build: "curse", job: "is made out to Gloria, and waits for her", cost: null, does: [], up: [], bound: true },
} as const satisfies Record<string, C>;
