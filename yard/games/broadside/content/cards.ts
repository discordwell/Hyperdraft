// The cards, as data. Placeholders: they prove the pieces and hold the economy up until the real pool is written.
// `job` says what a card does that no other card does.

import type { Card } from "../rules/types.ts";
import type { AnyUse } from "./verbs.ts";

type C = Card<AnyUse>;

export const STARTER = ["gun", "gun", "gun", "gun", "plate", "plate", "plate", "plate", "steer", "heavy"] as const;

export const CARDS = {
  gun: { rarity: "starter", build: "starter", job: "the plain hit", cost: 1, does: [{ v: "hit", n: 6 }], up: [{ does: [{ v: "hit", n: 5, times: 2 }] }] },
  plate: { rarity: "starter", build: "starter", job: "the plain guard", cost: 1, does: [{ v: "shield", n: 5 }], up: [{ does: [{ v: "shield", n: 5 }, { v: "draw", n: 1 }] }] },
  steer: { rarity: "starter", build: "starter", job: "the plain move", cost: 0, does: [{ v: "helm", n: 1 }], up: [{ does: [{ v: "helm", n: 1 }, { v: "draw", n: 1 }] }] },
  heavy: { rarity: "starter", build: "starter", job: "one big hit for aim to lift", cost: 2, does: [{ v: "hit", n: 13 }], up: [{ cost: 1 }] },

  pair: { rarity: "common", build: "guns", job: "cheap hits that aim lifts twice", cost: 1, does: [{ v: "hit", n: 4, times: 2 }], up: [{ does: [{ v: "hit", n: 4, times: 3 }] }] },
  sweep: { rarity: "common", build: "helm", job: "hits all who are close", cost: 1, does: [{ v: "rake", n: 6 }], up: [{ does: [{ v: "helm", n: 1 }, { v: "rake", n: 8 }] }] },
  passing: { rarity: "common", build: "helm", job: "a hit that moves first", cost: 1, does: [{ v: "helm", n: 1 }, { v: "hit", n: 7 }], up: [{ does: [{ v: "helm", n: 2 }, { v: "hit", n: 10 }] }] },
  bulkhead: { rarity: "common", build: "guard", job: "the most guard for one energy", cost: 1, does: [{ v: "shield", n: 8 }], up: [{ does: [{ v: "shield", n: 12 }] }] },
  watch: { rarity: "common", build: "guard", job: "guard that keeps the hand full", cost: 1, does: [{ v: "shield", n: 5 }, { v: "draw", n: 1 }], up: [{ does: [{ v: "shield", n: 5 }, { v: "draw", n: 2 }] }] },
  charge: { rarity: "common", build: "mines", job: "mines on one foe", cost: 1, does: [{ v: "mine", n: 4 }], up: [{ does: [{ v: "mine", n: 6 }] }] },
  screen: { rarity: "common", build: "mines", job: "guard while mines work", cost: 1, does: [{ v: "mine", n: 2 }, { v: "shield", n: 5 }], up: [{ does: [{ v: "mine", n: 3 }, { v: "shield", n: 7 }] }] },
  slip: { rarity: "common", build: "helm", job: "steps for nothing", cost: 0, does: [{ v: "helm", n: 2 }], up: [{ does: [{ v: "helm", n: 2 }, { v: "draw", n: 1 }] }] },
  salvage: { rarity: "common", build: "guns", job: "a hit that earns", cost: 1, does: [{ v: "hit", n: 8 }, { v: "gold", n: 4 }, { v: "once" }], up: [{ does: [{ v: "hit", n: 10 }, { v: "gold", n: 8 }, { v: "once" }] }] },

  ranging: { rarity: "uncommon", build: "guns", job: "aim that lasts the fight", cost: 1, does: [{ v: "aim", n: 2 }, { v: "once" }], up: [{ does: [{ v: "aim", n: 3 }, { v: "once" }] }] },
  sight: { rarity: "uncommon", build: "guns", job: "aim that replaces itself", cost: 1, does: [{ v: "aim", n: 1 }, { v: "draw", n: 1 }], up: [{ cost: 0 }] },
  volley: { rarity: "uncommon", build: "guns", job: "many small hits", cost: 2, does: [{ v: "hit", n: 4, times: 4 }], up: [{ does: [{ v: "hit", n: 4, times: 5 }] }] },
  wake: { rarity: "uncommon", build: "helm", job: "turns steps into one hit", cost: 1, does: [{ v: "wake", n: 5 }], up: [{ does: [{ v: "wake", n: 8 }] }] },
  hardover: { rarity: "uncommon", build: "helm", job: "steps that pay energy back", cost: 1, does: [{ v: "helm", n: 3 }, { v: "power", n: 1 }], up: [{ cost: 0 }] },
  burst: { rarity: "uncommon", build: "mines", job: "sets mines off at once", cost: 1, does: [{ v: "blast", n: 2 }], up: [{ does: [{ v: "blast", n: 3 }] }] },
  nets: { rarity: "uncommon", build: "mines", job: "mines and a close hit in one", cost: 1, does: [{ v: "mine", n: 3 }, { v: "rake", n: 5 }], up: [{ does: [{ v: "mine", n: 5 }, { v: "rake", n: 5 }] }] },
  bulwark: { rarity: "uncommon", build: "guard", job: "guard for a whole turn", cost: 2, does: [{ v: "shield", n: 18 }], up: [{ cost: 1 }] },

  salvo: { rarity: "rare", build: "guns", job: "the most hits in one card", cost: 2, does: [{ v: "hit", n: 4, times: 6 }], up: [{ does: [{ v: "hit", n: 4, times: 8 }] }] },
  deadeye: { rarity: "rare", build: "guns", job: "a great lift of aim", cost: 2, does: [{ v: "aim", n: 4 }, { v: "once" }], up: [{ cost: 1 }] },
  field: { rarity: "rare", build: "mines", job: "mines enough to win alone, slowly", cost: 2, does: [{ v: "mine", n: 9 }], up: [{ does: [{ v: "mine", n: 14 }] }] },
  flank: { rarity: "rare", build: "helm", job: "makes the steps it hits with", cost: 2, does: [{ v: "helm", n: 3 }, { v: "wake", n: 9 }, { v: "draw", n: 1 }], up: [{ cost: 1 }] },
  allhands: { rarity: "rare", build: "guard", job: "a whole second hand", cost: 0, does: [{ v: "power", n: 2 }, { v: "draw", n: 2 }, { v: "once" }], up: [{ does: [{ v: "power", n: 2 }, { v: "draw", n: 4 }, { v: "once" }] }] },
  patch: { rarity: "rare", build: "guard", job: "mends the hull in a fight", cost: 1, does: [{ v: "heal", n: 6 }, { v: "once" }], up: [{ does: [{ v: "heal", n: 6 }, { v: "shield", n: 12 }, { v: "once" }] }] },

  leak: { rarity: "curse", build: "curse", job: "hurts while it is in hand", cost: null, does: [{ v: "leak", n: 2 }], up: [] },
  ballast: { rarity: "curse", build: "curse", job: "takes a place in the hand", cost: null, does: [], up: [] },
} as const satisfies Record<string, C>;
