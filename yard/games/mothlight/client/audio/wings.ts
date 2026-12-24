// What is heard close by in a fight with little health left, while everything further off has gone dull (hurt.ts says
// when): Pip's wings give out twice a round (falter.ts, which the body keeps to as well), and the lantern's flame beats.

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

/** The lantern's flame, near: it draws itself together and lets go, twice, the second time softer. Its low is felt; what a small speaker has of it is the breath of the flame and the ring of its glass. */
export function beats(s: Synth, at: number, peak = 1): void {
  for (const [after, loud, freq] of [[0, 1, 62], [0.27, 0.62, 54]] as const) {
    const t = at + after;
    s.tone({ type: "sine", freq: freq * 1.5, to: freq, at: t, dur: 0.24, attack: 0.012, peak: 0.62 * loud * peak });
    s.tone({ type: "triangle", freq: freq * 4.4, to: freq * 2.6, at: t, dur: 0.16, attack: 0.01, peak: 0.5 * loud * peak });
    s.burst({ at: t, dur: 0.18, type: "bandpass", freq: 520, to: 230, q: 0.7, attack: 0.024, peak: 1.5 * loud * peak });
  }
  glass(s, at + 0.012, s.vary(1174.7, 0.003), 0.5, 0.05 * peak);
}
/** How many times it beats in a round. */
const BEATS = 9;

export const FAILING = bed(ROUND, async (ctx) => {
  const d = new Desk(ctx, 31, ROUND, { gain: -11, room: 0.9, dark: 1400, top: 4200 });
  const s = d.synth(d.place({ wet: -13 }));
  for (const { at, ms } of TRIES) gives(s, at / 1000, ms, ms / TRIES[0].ms);
  const near = d.synth(d.place({ gain: -2, wet: -20 }));
  for (let i = 0; i < BEATS; i++) beats(near, 0.02 + (i * ROUND.seconds) / BEATS);
});
