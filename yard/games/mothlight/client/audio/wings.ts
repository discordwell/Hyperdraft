// Pip's wings giving out, as they are heard under a fight it has little health left in: twice a round they beat, weaken and
// drop (falter.ts, which the body keeps to as well). hurt.ts says when.

import { ROUND_MS, STROKE_MS, TRIES } from "../falter.ts";
import type { Synth } from "./kit.ts";
import { Desk, glass } from "./kit.ts";
import { bed } from "./sea.ts";

const ROUND = { seconds: ROUND_MS / 1000, tail: 1 };

/** Wings that beat from `at` on for `ms` and cannot: powdery air, each stroke weaker, duller and later than the last; then they drop, and the lantern swings on its ring. */
export function gives(s: Synth, at: number, ms: number, peak = 1): void {
  const strokes = Math.round(ms / STROKE_MS), end = at + ms / 1000;
  for (let i = 0; i < strokes; i++) {
    const far = i / strokes, t = at + (ms / 1000) * (0.86 * far + 0.14 * far * far), loud = peak * (1 - 0.6 * far) * (i % 2 === 0 ? 1 : 0.72);
    s.burst({ at: t, dur: 0.075, type: "bandpass", freq: s.vary(1250 - 520 * far, 0.08), to: 520 - 160 * far, q: 0.7, attack: 0.016, peak: loud });
    s.burst({ at: t, dur: 0.05, type: "bandpass", freq: s.vary(2600 - 900 * far, 0.1), q: 0.8, attack: 0.01, peak: 0.24 * loud });
  }
  s.burst({ at: end - 0.05, dur: 0.24, type: "bandpass", freq: 620, to: 260, q: 0.7, attack: 0.03, peak: 0.8 * peak });
  glass(s, end + 0.06, s.vary(610, 0.02), 0.22, 0.1 * peak);
  glass(s, end + 0.21, s.vary(520, 0.02), 0.18, 0.05 * peak);
}

export const FAILING = bed(ROUND, async (ctx) => {
  const d = new Desk(ctx, 31, ROUND, { gain: -11, room: 0.9, dark: 1400, top: 4200 });
  const s = d.synth(d.place({ wet: -13 }));
  for (const { at, ms } of TRIES) gives(s, at / 1000, ms, ms / TRIES[0].ms);
});
