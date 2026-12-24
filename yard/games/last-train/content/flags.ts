// What a run has done that a scene of the story turns on (core `FlagDef`): the road sets them, seams.ts reads them.

import type { FlagDef } from "../../../packages/core/src/index.ts";
import { flagId } from "../../../packages/core/src/index.ts";

/** She has taken one of the Devil's offers, so his bills of sale are on her cards until Act 3 starts. */
export const BILLED = flagId("billed");
/** Ezra is aboard. */
export const EZRA = flagId("ezra");

export const FLAGS: readonly FlagDef[] = [
  { id: BILLED, meaning: "She has taken one of the Devil's offers." },
  { id: EZRA, meaning: "Ezra is aboard." },
];
