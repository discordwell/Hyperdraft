// As decided: the pack as written, the game's default variant (the T4 unit pack, round 2). T5 has not read the cage's
// forks yet (bible/forks.json), so it sets nothing, and it is the only variant: T5 adds one for each fork it keeps open.

import type { VariantFile } from "../../../packages/core/src/index.ts";
import { CAGE_TUNING } from "../mechanics/cage/tuning.ts";

export const AS_DECIDED_FILE: VariantFile = {
  title: "As decided",
  about: `The cage as the mechanic stage decided it: a short cage is held for ${CAGE_TUNING.doorPrice} health a bar short, or it bursts.`,
  sets: {},
};
