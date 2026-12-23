// What people put on the lid, since the two are going up anyway. It stays there until the run is over: it helps, and some of it weighs.
// `plain` ones lie at a stop of their own, in a hard fight and at an open door; an `event` one comes only from the event that names it.

import type { Artifact } from "../../../packages/run/src/index.ts";

export const ARTIFACTS = {
  oil: { tier: "plain", always: [{ v: "further", n: 1 }] },
  cage: { tier: "plain", always: [{ v: "hand", n: 1 }, { v: "lidHers", n: 1 }] },
  rice: { tier: "plain", always: [{ v: "lidHis", n: 1 }], when: [{ on: "fightWon", does: [{ v: "heal", n: 3 }] }] },
  webbing: { tier: "plain", always: [{ v: "tied", n: 1 }] },
  gloves: { tier: "event", always: [{ v: "hers", n: 1 }] },
  watch: { tier: "event", always: [{ v: "price", by: -0.25 }] },
} as const satisfies Readonly<Record<string, Artifact>>;
