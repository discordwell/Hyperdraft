// Beast's variants (docs/yard/harness/DESIGN.md 5.6): one file a variant, named by its file. As decided is the content
// as written and the default; each other is a fork T5 kept open (bible/forks.json `settled.state` "open"), its arm's
// sets copied. test/variants.test.ts holds that every file here is listed and that each open fork has its variant.

import type { Content, NamedTuning, Tunings } from "../../../packages/core/src/index.ts";
import { readVariant } from "../../../packages/core/src/index.ts";
import { AS_DECIDED_FILE } from "./as-decided.ts";
import { COUNT_UP_FILE } from "./count-up.ts";

export const AS_DECIDED: NamedTuning = readVariant("as-decided", AS_DECIDED_FILE);
export const COUNT_UP: NamedTuning = readVariant("count-up", COUNT_UP_FILE);

/** The files of this folder, by name, the default first: what `beastTunings` lists. */
export const VARIANT_FILES: readonly string[] = ["as-decided", "count-up"];

/** The variants over `base` (the pack's content), as decided first. */
export function beastTunings(base: Content): Tunings {
  return { base, list: [AS_DECIDED, COUNT_UP] };
}
