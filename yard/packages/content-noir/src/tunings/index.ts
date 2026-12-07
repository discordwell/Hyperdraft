// The noir game's named tunings (2026-12-06, BRIEF 5.11: "I want you to make a mode where you take that and then you
// go a bit further ... let me play both the loose and the extra loose ones"). Loose is the content as written and the
// default; extra loose sets numbers on top of it (core tunings.ts says what a tuning may set).

import type { Content, NamedTuning, Tunings } from "@yard/core";
import { EXTRA_LOOSE } from "./extra-loose.ts";

export const LOOSE: NamedTuning = {
  name: "loose",
  title: "Loose",
  about: "The game as written: bold builds that break it a little, enemies grown to plan for them.",
  sets: {},
};

export { EXTRA_LOOSE };

/** The tunings over `base` (content-noir's content), loose first. */
export function noirTunings(base: Content): Tunings {
  return { base, list: [LOOSE, EXTRA_LOOSE] };
}
