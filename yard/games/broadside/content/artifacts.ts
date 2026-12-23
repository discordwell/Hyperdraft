// The artifacts, as data. What an artifact does is said in verbs; `on` names the moment it waits for (WEIGHTS in
// numbers.ts lists them all). A boss's artifact always has a price that changes how you sail.

import type { Artifact, RestOffer, Hook } from "../../../packages/run/src/types.ts";
import type { AnyUse, RunUse } from "./verbs.ts";
import type { FightMoment, RunMoment } from "./numbers.ts";

type A = Omit<Artifact<AnyUse>, "when" | "rest"> & { readonly when?: readonly (Hook<RunUse, RunMoment> | Hook<AnyUse, FightMoment>)[]; readonly rest?: readonly RestOffer<RunUse>[] };

export const ARTIFACTS = {
  strongbox: { tier: "opening", when: [{ on: "gained", does: [{ v: "gold", n: 100 }] }] },
  shipwright: { tier: "opening", when: [{ on: "gained", does: [{ v: "upgrade", n: 2 }] }] },
  clearout: { tier: "opening", when: [{ on: "gained", does: [{ v: "remove", n: 2 }] }] },
  sealed: { tier: "opening", when: [{ on: "gained", does: [{ v: "draft", rarity: "rare" }, { v: "card", id: "ballast" }] }] },

  surgeon: { tier: "plain", when: [{ on: "fightWon", does: [{ v: "heal", n: 4 }] }] },
  purse: { tier: "plain", when: [{ on: "fightWon", does: [{ v: "gold", n: 6 }] }] },
  ledger: { tier: "plain", always: [{ v: "price", by: -0.2 }] },
  spyglass: { tier: "plain", always: [{ v: "offer", n: 1 }] },
  crane: { tier: "plain", rest: [{ id: "overhaul", does: [{ v: "upgrade", n: 2 }, { v: "hurt", n: 6 }] }] },
  keel: { tier: "plain", when: [{ on: "gained", does: [{ v: "healthMax", n: 10 }] }] },
  logbook: { tier: "plain", when: [{ on: "stop", every: 4, does: [{ v: "gold", n: 18 }] }] },
  hammock: { tier: "plain", always: [{ v: "rests", by: 0.5 }] },
  whetstone: { tier: "plain", when: [{ on: "cardTaken", every: 3, does: [{ v: "upgrade", n: 1 }] }] },
  hermit: { tier: "plain", when: [{ on: "cardPassed", does: [{ v: "healthMax", n: 2 }] }] },
  gunner: { tier: "plain", when: [{ on: "fightBegun", does: [{ v: "loud", n: 1 }] }] },
  awning: { tier: "plain", when: [{ on: "fightBegun", does: [{ v: "bumpers", n: 9 }] }] },
  rack: { tier: "plain", when: [{ on: "turnBegun", every: 3, does: [{ v: "draw", n: 2 }] }] },
  rudder: { tier: "plain", when: [{ on: "turnBegun", does: [{ v: "bend", n: 1 }] }] },
  roofrack: { tier: "plain", always: [{ v: "trunk", n: 2 }] },
  power: { tier: "plain", always: [{ v: "keel" }] },
  decals: { tier: "plain", always: [{ v: "hot", n: 1 }] },
  jerry: { tier: "plain", always: [{ v: "spark" }] },
  finger: { tier: "plain", always: [{ v: "parade", n: 2 }] },
  dice: { tier: "plain", always: [{ v: "bell", n: 1 }] },

  // These change what a good drive is.
  bobble: { tier: "plain", always: [{ v: "nod", n: 2 }] },
  cruise: { tier: "plain", always: [{ v: "cruise", n: 2 }] },
  cupHolder: { tier: "plain", always: [{ v: "cup" }] },
  siphon: { tier: "plain", always: [{ v: "siphon", n: 2 }] },
  sensor: { tier: "plain", always: [{ v: "sensor" }] },
  mirrors: { tier: "plain", always: [{ v: "mirror", n: 1 }] },
  tires: { tier: "plain", when: [{ on: "turnBegun", every: 3, does: [{ v: "skid" }] }] },
  star: { tier: "plain", always: [{ v: "star", n: 2 }] },
  hole: { tier: "plain", always: [{ v: "hole", n: 6 }] },

  // What the roadside hands over. The Old Horn, the Little Tug and the Toaster can also be found.
  chair: { tier: "event", when: [{ on: "event", does: [{ v: "heal", n: 10 }] }] },
  dog: { tier: "event", when: [{ on: "turnBegun", every: 3, does: [{ v: "loud", n: 1 }] }] },
  cone: { tier: "event", when: [{ on: "fightBegun", does: [{ v: "coneEach", hit: 8 }] }] },
  otherBag: { tier: "event", when: [{ on: "fightBegun", does: [{ v: "strange", of: ["loader", "slow", "back", "tip", "drill", "cross", "long", "flash", "prow", "answer"] }] }] },
  toy: { tier: "event", when: [{ on: "turnBegun", every: 3, does: [{ v: "bumpers", n: 6 }] }] },
  ornament: { tier: "event", always: [{ v: "bull", times: 2 }] },
  papers: { tier: "event", when: [{ on: "cardRemoved", does: [{ v: "upgrade", n: 1 }] }, { on: "gained", does: [{ v: "remove", n: 1 }] }] },
  microphone: { tier: "event", always: [{ v: "quiet" }] },
  cups: { tier: "event", when: [{ on: "turnBegun", does: [{ v: "cups", n: 1, id: "cups" }] }] },

  furnace: { tier: "boss", always: [{ v: "sides", n: 1 }, { v: "rests", by: -1 }] },
  press: { tier: "boss", always: [{ v: "hand", n: 2 }, { v: "offer", n: -1 }] },
  overload: { tier: "boss", when: [{ on: "turnBegun", does: [{ v: "gas", n: 1 }, { v: "bend", n: 1 }] }, { on: "gained", does: [{ v: "card", id: "leak", n: 2 }] }] },
  stopSign: { tier: "boss", always: [{ v: "sign", n: 1 }] },
  porch: { tier: "boss", when: [{ on: "fightBegun", does: [{ v: "gather" }] }, { on: "turnBegun", does: [{ v: "porch", n: 1 }] }] },
  signal: { tier: "boss", always: [{ v: "signal", harder: 0.4 }] },
  mint: { tier: "boss", always: [{ v: "price", by: -0.5 }], when: [{ on: "fightWon", does: [{ v: "hurt", n: 2 }] }] },
} as const satisfies Record<string, A>;
