// Last Train's variants (docs/yard/harness/DESIGN.md 5.6): one file a variant, named by its file. As decided is the
// content as written and the default; past-hand is a fork T5 kept open (bible/forks.json `settled.state` "open"), its arm's
// sets copied, and riders-carriages is built beside the game until it is decided. test/variants.test.ts holds that every file here is listed and that each open fork has its variant.
//
// Beside them, for measuring alone (core `NamedTuning.measure`: no player is offered one), a run that is handed a kind of
// deck (cores.ts, one a kind: `core-ash`) and one that is given nothing (takes-nothing.ts).

import type { Content, NamedTuning, Tunings } from "../../../packages/core/src/index.ts";
import { readVariant } from "../../../packages/core/src/index.ts";
import { AS_DECIDED_FILE } from "./as-decided.ts";
import { CORE_FILES } from "./cores.ts";
import { PAST_HAND_FILE } from "./past-hand.ts";
import { RIDERS_CARRIAGES_FILE } from "./riders-carriages.ts";
import { TAKES_NOTHING_FILE } from "./takes-nothing.ts";

export const AS_DECIDED: NamedTuning = readVariant("as-decided", AS_DECIDED_FILE);
export const PAST_HAND: NamedTuning = readVariant("past-hand", PAST_HAND_FILE);
export const RIDERS_CARRIAGES: NamedTuning = readVariant("riders-carriages", RIDERS_CARRIAGES_FILE);

/** Those made for measuring. */
const MEASURES: readonly NamedTuning[] = [readVariant("takes-nothing", TAKES_NOTHING_FILE), ...Object.entries(CORE_FILES).map(([name, file]) => readVariant(name, file))];

/** The variants over `base` (the pack's content), as decided first, those for measuring last. */
export function trainTunings(base: Content): Tunings {
  return { base, list: [AS_DECIDED, PAST_HAND, RIDERS_CARRIAGES, ...MEASURES] };
}
