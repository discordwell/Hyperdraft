// Pip's own time on the sea: it goes on from the picture of Pip on the title (../drawn.ts), and never back.

import type { tookUp } from "../drawn.ts";

type TakenUp = ReturnType<typeof tookUp>;

/** Pip begins to stir as its picture on the title is half gone, and moves in full a moment later; `ms` since Pip took its place. */
const stirsAt = (ms: number): number => { const k = Math.min(1, Math.max(0, (ms - 200) / 1300)); return k * k * (3 - 2 * k); };

/**
 * `up` is the title's picture that was given over before this stage was made. `at` is told before every frame the sea's
 * time, in s, and the picture given over last. The sea's clock begins again with every fight; Pip only takes from it how
 * long it is since the last frame.
 */
export function makeGoesOn(up: TakenUp) {
  let from = up, last = 0, time = 0, awake = Infinity;
  return {
    at(sea: number, now: TakenUp): { readonly time: number; readonly stirs: number } {
      const step = sea < last ? sea : sea - last;
      last = sea;
      time += step;
      awake += step * 1000;
      if (now !== null && now !== from) [from, time, awake] = [now, now.ms / 1000, 0];
      return { time, stirs: stirsAt(awake) };
    },
  };
}
