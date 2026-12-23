// What a run holds until its end. `always` bends a number of the run or of the fight, `when` waits for a moment of the
// run, `rest` adds a thing to do at a rest. `plain` ones lie at an artifact stop, in a hard fight and in the shop; an
// `event` one comes only from the event that names it.

import type { Artifact } from "../../../packages/run/src/index.ts";

export const ARTIFACTS = {
  boots: { tier: "plain", always: [{ v: "stride", n: 1 }] },
  apron: { tier: "plain", when: [{ on: "fightWon", does: [{ v: "heal", n: 4 }] }] },
  lantern: { tier: "plain", always: [{ v: "hand", n: 1 }] },
  ladle: { tier: "event", always: [{ v: "might", n: 1 }] },
  ledger: { tier: "event", always: [{ v: "price", by: -0.25 }] },
} as const satisfies Readonly<Record<string, Artifact>>;
