// What is laid on a figure, each by what it is: health back, Heat in her fire, Drag on her tail, Strength gained, harm done.
// They say it in passing, under any blow.

import { fx } from "../../../packages/shell/src/audio/patches.ts";
import { BAR, along, iron, knock, push, struck, wavering } from "./patches.ts";

export const MARKS = {
  // Health: she drinks, twice, and is the better for it.
  "mark.heals": fx(520, -8, (s) => {
    [0, 0.13].forEach((at, i) => {
      const f = s.vary(i === 0 ? 392 : 494, 0.01);
      s.chain(s.osc("sine", f * 0.72, at, 0.11, f * 1.1), s.env(at, 0.012, 0.13, 0.8));
      s.burst({ at, dur: 0.07, type: "bandpass", freq: f * 1.9, to: f * 3, q: 5, attack: 0.012, peak: 0.6 });
      s.modal(at + 0.02, [{ f: f * 2, decay: 0.3, amp: 0.3 }, { f: f * 3, decay: 0.2, amp: 0.1 }]);
    });
  }),
  // Heat: the fire draws a breath.
  "mark.heat": fx(380, -9, (s) => {
    const draws = wavering(s, 0, 0.36, 1, 24, 0.6);
    s.noise(0, 0.36).connect(s.filter("bandpass", 420, 0.8, { to: 1150, at: 0, until: 0.2 })).connect(draws);
    s.chain(draws, s.swell(0, 0.09, 0.04, 0.2, 1));
    s.grains({ at: 0.05, span: 0.2, count: 6, dur: [0.004, 0.012], freq: [2200, 4600], q: 3, db: [-14, -5] });
  }),
  // Drag: iron along the ballast, and it holds.
  "mark.drag": fx(440, -4, (s) => {
    const shudder = s.ctx.createGain();
    along(shudder.gain, [[0, 0], [0.03, 1], [0.2, 0.75], [0.3, 0]]);
    s.chain(s.osc("sawtooth", s.vary(156, 0.04), 0, 0.3, 104), s.filter("bandpass", 940, 5, { to: 620, at: 0, until: 0.28 }), shudder);
    s.noise(0, 0.3).connect(s.filter("bandpass", 1700, 1.2)).connect(s.env(0, 0.02, 0.3, 0.5)).connect(shudder);
    struck(s, { at: 0.27, f: 300, peak: 0.6, ring: 0.09, dull: 1 });
    push(s, 0.27, 130, 70, 0.08, 0.5);
  }),
  // Strength: wound up, three teeth.
  "mark.strong": fx(360, -4, (s) => {
    [0, 0.07, 0.135].forEach((at, i) => {
      knock(s, at, 1900 + 250 * i, 0.4, 0.007);
      struck(s, { at, f: 470 * 1.19 ** i, peak: 0.45 + 0.1 * i, ring: i === 2 ? 0.14 : 0.04, modes: BAR, dull: 0.9 });
    });
    push(s, 0.135, 110, 165, 0.12, 0.5);
  }),
  // Harm: a bolt let go, and it hangs.
  "mark.harm": fx(400, -8, (s) => {
    knock(s, 0, 1500, 0.5, 0.012);
    s.chain(s.osc("triangle", s.vary(466, 0.02), 0, 0.3, 233), s.env(0, 0.004, 0.32, 0.6));
    s.chain(s.osc("triangle", s.vary(494, 0.02), 0, 0.3, 240), s.env(0, 0.004, 0.32, 0.45));
    iron(s, 0.1, [1310, 1880], 0.12, 0.12);
  }),
} as const;
export type Mark = keyof typeof MARKS;
