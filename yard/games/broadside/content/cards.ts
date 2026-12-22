// The cards, as data. `cost` is the room a card takes in a side; `wheel` is what it gives at the wheel instead: a
// sharper turn or more speed. `job` says what a card does that no other card does. The one tune-up of each changes what
// it multiplies, or a condition of it.

import type { Card } from "../rules/types.ts";
import type { AnyUse } from "./verbs.ts";

type C = Card<AnyUse> & { readonly wheel?: "turn" | "thrust" };

export const STARTER = ["gun", "gun", "gun", "gun", "gun", "blast", "plate", "plate", "plate", "pot"] as const;

export const CARDS = {
  gun: { rarity: "starter", build: "starter", job: "the plain honk that everything else is measured by", cost: 1, wheel: "turn", does: [{ v: "hit", n: 4 }], up: [{ does: [{ v: "hit", n: 4 }, { v: "near", times: 4 }] }] },
  blast: { rarity: "starter", build: "starter", job: "moves a ship, and with it the course and the guns it had planned", cost: 1, wheel: "turn", does: [{ v: "hit", n: 1 }, { v: "push", n: 3 }], up: [{ does: [{ v: "hit", n: 1 }, { v: "push", n: 3 }, { v: "crash", times: 3 }] }] },
  plate: { rarity: "starter", build: "starter", job: "takes hits for the hull, and fills a place", cost: 1, wheel: "thrust", does: [{ v: "bumper", n: 6 }], up: [{ does: [{ v: "bumper", n: 6 }, { v: "grow", n: 3 }] }] },
  pot: { rarity: "starter", build: "starter", job: "harm that comes later and without you", cost: 1, wheel: "thrust", does: [{ v: "burn", n: 4 }], up: [{ does: [{ v: "burn", n: 4 }, { v: "spread", n: 3 }] }] },

  twin: { rarity: "common", build: "guns", job: "small honks: gains twice from everything that makes a honk louder", cost: 1, wheel: "turn", does: [{ v: "hit", n: 3, times: 2 }], up: [{ does: [{ v: "hit", n: 3, times: 3 }] }] },
  tally: { rarity: "common", build: "guns", job: "pays for the length of the line, the last ship most", cost: 1, wheel: "turn", does: [{ v: "hit", n: 2 }, { v: "tally", n: 4 }], up: [{ does: [{ v: "hit", n: 2 }, { v: "tally", n: 7 }] }] },
  wait: { rarity: "common", build: "guns", job: "pays for not honking yet", cost: 1, wheel: "thrust", does: [{ v: "hit", n: 3 }, { v: "wait", n: 4 }], up: [{ does: [{ v: "hit", n: 3 }, { v: "wait", n: 7 }] }] },
  drill: { rarity: "uncommon", build: "guns", job: "grows every honk for good, by hits", cost: 1, wheel: "thrust", does: [{ v: "hit", n: 2 }, { v: "drill", n: 1 }], up: [{ does: [{ v: "hit", n: 2, times: 2 }, { v: "drill", n: 1 }] }] },
  cross: { rarity: "uncommon", build: "guns", job: "pays for driving between two", cost: 1, wheel: "turn", does: [{ v: "hit", n: 5 }, { v: "again" }], up: [{ does: [{ v: "hit", n: 5 }, { v: "again", always: true }] }] },
  long: { rarity: "uncommon", build: "guns", job: "reach: a side bears where nothing else would", cost: 2, wheel: "turn", does: [{ v: "hit", n: 6 }, { v: "far" }], up: [{ cost: 1 }] },
  loader: { rarity: "rare", build: "guns", job: "gives up a place to keep the others full", cost: 1, wheel: "thrust", does: [{ v: "reload" }], up: [{ does: [{ v: "reload", both: true }] }] },

  kindle: { rarity: "common", build: "mines", job: "burns the more the more ships burn", cost: 1, wheel: "thrust", does: [{ v: "burn", n: 3 }, { v: "kindle", n: 2 }], up: [{ does: [{ v: "burn", n: 3 }, { v: "kindle", n: 4 }] }] },
  cones: { rarity: "common", build: "mines", job: "fills the road, the more the longer the drive, and it waits there", cost: 1, wheel: "thrust", does: [{ v: "cones", n: 8, every: 2 }], up: [{ does: [{ v: "cones", n: 8, every: 1 }] }] },
  tar: { rarity: "common", build: "mines", job: "holds a ship now to break it next turn", cost: 1, wheel: "turn", does: [{ v: "tar", times: 2 }], up: [{ does: [{ v: "tar", times: 3 }] }] },
  bellows: { rarity: "uncommon", build: "mines", job: "multiplies a burn", cost: 1, wheel: "thrust", does: [{ v: "bellows", times: 2 }], up: [{ does: [{ v: "bellows", times: 3 }] }] },
  flash: { rarity: "uncommon", build: "mines", job: "turns a burn into harm now", cost: 1, wheel: "turn", does: [{ v: "flash" }], up: [{ does: [{ v: "flash", times: 2 }] }] },
  smoke: { rarity: "uncommon", build: "mines", job: "makes the way you came a wall to hide behind", cost: 1, wheel: "turn", does: [{ v: "smoke" }], up: [{ does: [{ v: "smoke" }, { v: "burn", n: 4 }] }] },
  slow: { rarity: "rare", build: "mines", job: "makes every drive a wall for the rest of the fight", cost: 1, wheel: "turn", does: [{ v: "keep" }], up: [{ does: [{ v: "keep", wide: true }] }] },

  wheel: { rarity: "common", build: "helm", job: "pays for meeting them late in a long drive", cost: 1, wheel: "thrust", does: [{ v: "run" }], up: [{ does: [{ v: "run", times: 2 }] }] },
  spill: { rarity: "common", build: "helm", job: "turns steering into honking", cost: 1, wheel: "turn", does: [{ v: "hit", n: 2 }, { v: "spill", n: 3 }], up: [{ does: [{ v: "hit", n: 2 }, { v: "spill", n: 5 }] }] },
  prow: { rarity: "uncommon", build: "helm", job: "makes driving into a ship a weapon", cost: 1, wheel: "thrust", does: [{ v: "prow", times: 2 }], up: [{ does: [{ v: "prow", times: 3 }] }] },
  sail: { rarity: "uncommon", build: "helm", job: "raises the top of every drive to come", cost: 1, wheel: "thrust", does: [{ v: "wheel", does: [{ v: "top", n: 2 }] }, { v: "once" }], up: [{ does: [{ v: "wheel", does: [{ v: "top", n: 4 }] }, { v: "once" }] }] },
  skid: { rarity: "uncommon", build: "helm", job: "parts where you face from where you go", cost: 1, wheel: "turn", does: [{ v: "wheel", does: [{ v: "skid" }] }], up: [{ does: [{ v: "wheel", does: [{ v: "skid" }, { v: "draw", n: 1 }] }] }] },
  back: { rarity: "rare", build: "helm", job: "passes every ship twice, once on each side", cost: 1, wheel: "turn", does: [{ v: "wheel", does: [{ v: "back" }] }], up: [{ does: [{ v: "wheel", does: [{ v: "back" }, { v: "gas", n: 2 }] }] }] },

  hook: { rarity: "common", build: "guard", job: "puts a ship where you end: into a burn, or before its friends' guns", cost: 1, wheel: "thrust", does: [{ v: "tow" }], up: [{ does: [{ v: "tow", all: true }] }] },
  chain: { rarity: "common", build: "guard", job: "silences guns by where they are struck", cost: 1, wheel: "turn", does: [{ v: "hit", n: 2 }, { v: "mute" }], up: [{ does: [{ v: "hit", n: 2 }, { v: "mute", all: true }] }] },
  lookout: { rarity: "common", build: "helm", job: "cards for a card, and still a turn of the wheel", cost: 1, wheel: "turn", does: [{ v: "wheel", does: [{ v: "draw", n: 2 }] }], up: [{ does: [{ v: "wheel", does: [{ v: "draw", n: 3 }] }] }] },
  sledge: { rarity: "common", build: "guard", job: "the long shove: into something, or out of the way with its whole plan", cost: 2, wheel: "thrust", does: [{ v: "hit", n: 2 }, { v: "push", n: 6 }], up: [{ cost: 1 }] },
  spin: { rarity: "common", build: "guard", job: "sends a driver's course and its honks the other way, at its friends", cost: 1, wheel: "turn", does: [{ v: "hit", n: 2 }, { v: "spin" }], up: [{ does: [{ v: "hit", n: 2 }, { v: "spin", all: true }] }] },
  stare: { rarity: "common", build: "guard", job: "pays for stopping where they aim", cost: 1, wheel: "turn", does: [{ v: "wheel", does: [{ v: "stare", n: 1 }] }], up: [{ does: [{ v: "wheel", does: [{ v: "stare", n: 2 }] }] }] },
  pile: { rarity: "uncommon", build: "guard", job: "grows every crash for good, by crashes", cost: 1, wheel: "thrust", does: [{ v: "push", n: 2 }, { v: "pile", n: 1 }], up: [{ does: [{ v: "push", n: 2 }, { v: "pile", n: 2 }] }] },
  save: { rarity: "uncommon", build: "guard", job: "turns what a bumper takes into the next honk", cost: 1, wheel: "thrust", does: [{ v: "save" }], up: [{ does: [{ v: "save", times: 2 }] }] },
  burst: { rarity: "uncommon", build: "guard", job: "makes the middle of a crowd the place to end", cost: 1, wheel: "turn", does: [{ v: "burst", n: 4 }], up: [{ does: [{ v: "burst", n: 7 }] }] },
  heavy: { rarity: "rare", build: "guard", job: "makes every shove in the deck a crash", cost: 1, wheel: "thrust", does: [{ v: "heavy", n: 3 }], up: [{ does: [{ v: "heavy", n: 5 }] }] },
  answer: { rarity: "uncommon", build: "guard", job: "makes being hit a way to honk", cost: 1, wheel: "thrust", does: [{ v: "answer" }], up: [{ does: [{ v: "answer", times: 2 }] }] },
  tip: { rarity: "rare", build: "guns", job: "a honk that earns, for the whole test", cost: 1, wheel: "thrust", does: [{ v: "hit", n: 8 }, { v: "gold", n: 6 }, { v: "once" }], up: [{ does: [{ v: "hit", n: 8 }, { v: "gold", n: 12 }, { v: "once" }] }] },

  leak: { rarity: "curse", build: "curse", job: "hurts while it is in hand", cost: null, does: [{ v: "leak", n: 2 }], up: [] },
  ballast: { rarity: "curse", build: "curse", job: "takes a place in the hand", cost: null, does: [], up: [] },
  bag: { rarity: "curse", build: "curse", job: "is kept for somebody who comes back for it", cost: null, does: [], up: [], bound: true },
  yellow: { rarity: "curse", build: "curse", job: "is made out to Gloria, and waits for her", cost: null, does: [], up: [], bound: true },
} as const satisfies Record<string, C>;
