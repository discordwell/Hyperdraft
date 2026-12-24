// The case's steps for the band that still draws them in one row (encounter
// v2's A3, 2026-12-04): the beats flattened in the case's order, and the steps
// that take progress now, the open beat's unfilled ones (rules 31, 183). The
// new case band (ui-v2's C2) draws the beats themselves.

import type { StepKey, StepView } from "@yard/core";
import { openBeatIndex } from "@yard/core";

type Beats<S> = readonly { readonly steps: readonly S[]; /** It opens as a turn starts and has yet to (core BeatView). */ readonly nextTurn?: true }[];

/** Every step, beat after beat, left to right. */
export function stepsOf<S>(beats: Beats<S>): S[] {
  return beats.flatMap((b) => b.steps);
}

/** The keys of the steps that take progress now. */
export function openKeys(beats: Beats<{ readonly key: StepKey; readonly filled: boolean }>): ReadonlySet<StepKey> {
  const open = beats[openBeatIndex(beats)];
  return new Set(open === undefined || open.nextTurn === true ? [] : open.steps.filter((s) => !s.filled).map((s) => s.key));
}

/** The observation's steps that take progress now. */
export function openSteps(beats: Beats<StepView>): StepView[] {
  const keys = openKeys(beats);
  return stepsOf(beats).filter((s) => keys.has(s.key));
}
