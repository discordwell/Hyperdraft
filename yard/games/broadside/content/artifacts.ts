// The artifacts, as data. What an artifact does is said in verbs; `on` names the moment it waits for (OFTEN in
// numbers.ts lists them all). A boss's artifact always has a price that changes how you sail.

import type { Artifact, Berth, Hook } from "../rules/types.ts";
import type { AnyUse, RunUse } from "./verbs.ts";
import type { FightMoment, RunMoment } from "./numbers.ts";

type A = Omit<Artifact<AnyUse>, "when" | "dock"> & { readonly when?: readonly (Hook<RunUse, RunMoment> | Hook<AnyUse, FightMoment>)[]; readonly dock?: readonly Berth<RunUse>[] };

export const ARTIFACTS = {
  strongbox: { tier: "opening", when: [{ on: "gained", does: [{ v: "gold", n: 100 }] }] },
  shipwright: { tier: "opening", when: [{ on: "gained", does: [{ v: "upgrade", n: 2 }] }] },
  clearout: { tier: "opening", when: [{ on: "gained", does: [{ v: "remove", n: 2 }] }] },
  sealed: { tier: "opening", when: [{ on: "gained", does: [{ v: "draft", rarity: "rare" }, { v: "card", id: "ballast" }] }] },

  surgeon: { tier: "plain", when: [{ on: "fightWon", does: [{ v: "heal", n: 4 }] }] },
  purse: { tier: "plain", when: [{ on: "fightWon", does: [{ v: "gold", n: 6 }] }] },
  ledger: { tier: "plain", always: [{ v: "price", by: -0.2 }] },
  spyglass: { tier: "plain", always: [{ v: "offer", n: 1 }] },
  crane: { tier: "plain", dock: [{ id: "overhaul", does: [{ v: "upgrade", n: 2 }, { v: "hurt", n: 6 }] }] },
  keel: { tier: "plain", when: [{ on: "gained", does: [{ v: "hullMax", n: 10 }] }] },
  logbook: { tier: "plain", when: [{ on: "stop", every: 4, does: [{ v: "gold", n: 18 }] }] },
  hammock: { tier: "plain", always: [{ v: "repairs", by: 0.5 }] },
  whetstone: { tier: "plain", when: [{ on: "cardTaken", every: 3, does: [{ v: "upgrade", n: 1 }] }] },
  hermit: { tier: "plain", when: [{ on: "cardPassed", does: [{ v: "hullMax", n: 2 }] }] },
  gunner: { tier: "plain", when: [{ on: "fightBegun", does: [{ v: "aim", n: 1 }] }] },
  awning: { tier: "plain", when: [{ on: "fightBegun", does: [{ v: "shield", n: 9 }] }] },
  rack: { tier: "plain", when: [{ on: "turnBegun", every: 2, does: [{ v: "mine", n: 2 }] }] },
  rudder: { tier: "plain", when: [{ on: "turnBegun", does: [{ v: "helm", n: 1 }] }] },

  smith: { tier: "event", dock: [{ id: "temper", does: [{ v: "pay", n: 30 }, { v: "upgrade", n: 2 }] }] },

  furnace: { tier: "boss", always: [{ v: "energy", n: 1 }, { v: "repairs", by: -1 }] },
  press: { tier: "boss", always: [{ v: "hand", n: 2 }, { v: "offer", n: -1 }] },
  overload: { tier: "boss", always: [{ v: "energy", n: 1 }], when: [{ on: "gained", does: [{ v: "card", id: "leak" }, { v: "card", id: "leak" }] }] },
  mint: { tier: "boss", always: [{ v: "price", by: -0.5 }], when: [{ on: "fightWon", does: [{ v: "hurt", n: 2 }] }] },
} as const satisfies Record<string, A>;
