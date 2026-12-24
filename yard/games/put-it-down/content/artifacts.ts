// What people put on the lid, since the two are going up anyway. It stands in the middle, behind everybody, and weighs on neither end.
// `plain` ones lie at a stop of their own, in a hard fight and at an open door; an `event` one comes only from the event that names it.

import type { Artifact } from "../../../packages/run/src/index.ts";

export const ARTIFACTS = {
  oil: { tier: "plain", always: [{ v: "further", n: 1 }] },
  cage: { tier: "plain", always: [{ v: "hand", n: 1 }] },
  rice: { tier: "plain", when: [{ on: "fightWon", does: [{ v: "heal", n: 2 }] }] },
  webbing: { tier: "plain", always: [{ v: "tied", n: 1 }] },
  skate: { tier: "plain", always: [{ v: "rides", n: 4 }] },
  bowl: { tier: "plain", always: [{ v: "calm", n: 1 }] },
  // One for each way that counts what its keys make: the hand truck for crates, the sewing machine for music, the ladder for rungs broken on purpose; the oil is there and back's.
  truck: { tier: "plain", always: [{ v: "brings", n: 1 }] },
  sewing: { tier: "plain", always: [{ v: "beats", n: 1 }] },
  ladder: { tier: "plain", always: [{ v: "spare", n: 2 }] },
  thermos: { tier: "plain", always: [{ v: "his", n: 1 }] },
  gloves: { tier: "event", always: [{ v: "hers", n: 1 }] },
  cake: { tier: "event", always: [{ v: "slips", n: 5, tunes: 3 }] },
  watch: { tier: "event", always: [{ v: "price", by: -0.25 }] },
} as const satisfies Readonly<Record<string, Artifact>>;
