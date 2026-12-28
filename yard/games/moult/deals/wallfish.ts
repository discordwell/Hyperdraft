// The long game: a thin shell in the wood and a house by the end. How much it holds is mechanics/shells.ts `holdsIn`, kept from fight to fight by
// mechanics/things.ts.

import type { DealFile } from "../../../packages/core/src/index.ts";
import { KINDS } from "../mechanics/shells.ts";

const { holds, swells } = KINDS.wallfish;

export const WALLFISH: DealFile = {
  name: "The Wallfish's Shell",
  face: `It holds ${holds}, and you walk into each fight with it full. Win a fight and it holds ${swells!.won} more for good, ${swells!.hard} for a hard one.`,
  sets: {},
  // She walks in with it full as it is.
  leaves: ["cuirass", "laces"],
};
