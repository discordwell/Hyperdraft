// Last Train's variants (docs/yard/harness/DESIGN.md 5.6): one file a variant, named by its file. As decided is the
// content as written and the default; each other is a fork T5 kept open (bible/forks.json `settled.state` "open"), its
// arm's sets copied. test/variants.test.ts holds that every file here is listed and that each open fork has its variant.

import type { Content, NamedTuning, Tunings } from "../../../packages/core/src/index.ts";
import { readVariant } from "../../../packages/core/src/index.ts";
import { AS_DECIDED_FILE } from "./as-decided.ts";
import { PAST_HAND_FILE } from "./past-hand.ts";

export const AS_DECIDED: NamedTuning = readVariant("as-decided", AS_DECIDED_FILE);
export const PAST_HAND: NamedTuning = readVariant("past-hand", PAST_HAND_FILE);

/** The files of this folder, by name, the default first: what `trainTunings` lists. */
export const VARIANT_FILES: readonly string[] = ["as-decided", "past-hand"];

/** The variants over `base` (the pack's content), as decided first. */
export function trainTunings(base: Content): Tunings {
  return { base, list: [AS_DECIDED, PAST_HAND] };
}
