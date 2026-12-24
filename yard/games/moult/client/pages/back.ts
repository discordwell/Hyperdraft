// Whether she stands on a page again that she has seen, because she took a step back. What a page plays as it opens, and the
// numbers that count on it, have been seen then: all of it is there at once.

import type { Observation } from "../../../../packages/core/src/index.ts";

/** Every moment of a run a page has drawn; the session gives an undo the same one it had before the step. */
const seen = new WeakSet<Observation>();
let now: { readonly at: Observation | null; readonly back: boolean } = { at: null, back: false };

/** `at`: the run as it is (`Model.obs`), whatever the replay still shows of the step before. */
export function takenBack(at: Observation | null): boolean {
  if (at !== null && at !== now.at) {
    now = { at, back: seen.has(at) };
    seen.add(at);
  }
  return now.back;
}
