// Delve's variants (docs/yard/harness/DESIGN.md 5.6): one file a variant, named by its file. As decided is the content as
// written and the default; each other is a fork T5 kept open (bible/forks.json `settled.state` "open"), its arm's sets
// copied. A test holds that every file here is listed and that each open fork has its variant.

import type { Content, NamedTuning, Tunings } from "../../../packages/core/src/index.ts";
import { readVariant } from "../../../packages/core/src/index.ts";
import { AS_DECIDED_FILE } from "./as-decided.ts";
import { RING_AND_A_HALF_FILE } from "./ring-and-a-half.ts";

export const AS_DECIDED: NamedTuning = readVariant("as-decided", AS_DECIDED_FILE);
export const RING_AND_A_HALF: NamedTuning = readVariant("ring-and-a-half", RING_AND_A_HALF_FILE);

/** The files of this folder, by name, the default first: what `delveTunings` lists. */
export const VARIANT_FILES: readonly string[] = ["as-decided", "ring-and-a-half"];

/** The variants over `base` (the pack's content), as decided first. */
export function delveTunings(base: Content): Tunings {
  return { base, list: [AS_DECIDED, RING_AND_A_HALF] };
}
