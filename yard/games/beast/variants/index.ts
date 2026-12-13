// Beast's variants (docs/yard/harness/DESIGN.md 5.6): one file a variant, named by its file. As decided is the content
// as written and the default; each other is a fork T5 kept open (bible/forks.json `settled.state` "open"), its arm's
// sets copied. test/variants.test.ts holds that every file here is listed and that each open fork has its variant.
// Round 1's count-up was the pen's fork and went with it (LN186).

import type { Content, NamedTuning, Tunings } from "../../../packages/core/src/index.ts";
import { readVariant } from "../../../packages/core/src/index.ts";
import { AS_DECIDED_FILE } from "./as-decided.ts";

export const AS_DECIDED: NamedTuning = readVariant("as-decided", AS_DECIDED_FILE);

/** The files of this folder, by name, the default first: what `beastTunings` lists. */
export const VARIANT_FILES: readonly string[] = ["as-decided"];

/** The variants over `base` (the pack's content), as decided first. */
export function beastTunings(base: Content): Tunings {
  return { base, list: [AS_DECIDED] };
}
