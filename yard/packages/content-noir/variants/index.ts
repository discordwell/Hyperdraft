// The noir game's variants (docs/yard/harness/DESIGN.md 5.6; the named tunings of 2026-12-06, BRIEF 5.11: "I want you
// to make a mode where you take that and then you go a bit further ... let me play both the loose and the extra loose
// ones"). One file a variant, named by its file; loose is the content as written and the default, extra loose sets
// numbers on top of it (core tunings.ts says what a variant may set). A test holds that every file here is listed.

import type { Content, NamedTuning, Tunings } from "@yard/core";
import { readVariant } from "@yard/core";
import { EXTRA_LOOSE as EXTRA_LOOSE_FILE } from "./extra-loose.ts";
import { LOOSE_FILE } from "./loose.ts";

export const LOOSE: NamedTuning = readVariant("loose", LOOSE_FILE);
export const EXTRA_LOOSE: NamedTuning = readVariant("extra-loose", EXTRA_LOOSE_FILE);

/** The files of this folder, by name, the default first: what `noirTunings` lists. */
export const VARIANT_FILES: readonly string[] = ["loose", "extra-loose"];

/** The variants over `base` (content-noir's content), loose first. */
export function noirTunings(base: Content): Tunings {
  return { base, list: [LOOSE, EXTRA_LOOSE] };
}
