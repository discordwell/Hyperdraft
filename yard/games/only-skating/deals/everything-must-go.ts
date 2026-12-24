// Everything Must Go: a run that starts with sixty cards and is cut down, a fight at a time (packages/core/src/content.ts
// `Carves`). The parts that change what is offered after a fight have nothing to change here.

import type { DealFile } from "../../../packages/core/src/index.ts";

export const EVERYTHING_MUST_GO: DealFile = {
  name: "Everything Must Go",
  face: "You start with sixty cards, all different. After every fight you keep one of three, and the other two go.",
  sets: {},
  leaves: ["shopping_cart", "dumpster_key", "no_skating_sign"],
  carves: { starts: 60, shows: 3 },
};
