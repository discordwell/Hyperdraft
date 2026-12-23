// How they go down in Hasp and at the King's, where the floor is boards or stone and there are no leaves: what several
// share. Whoever has a way of its own has it with its other sounds (lodgers.ts, court.ts).

import { fx, hollow, horn, plate, timber } from "./matter.ts";

export const FLOOR = {
  /** A man with no plate lies down: knees, then the rest of him, and what he held is put by. */
  "down.man": fx(1100, -5, 2, (t) => {
    t.thump(0.02, 92, 0.1, 0.3);
    t.strike(0.02, timber(128, 0.07), 0.4, 0.007);
    t.band(0.05, 0.3, { f: [900, 600], q: 0.7, peak: 0.2, rough: 0.7 });
    t.thump(0.36, 70, 0.22, 1);
    t.strike(0.36, timber(104, 0.12), 0.9, 0.007);
    t.breath(0.5, 0.34, { peak: 0.3 });
    t.strike(0.72, [{ f: 1480, t: 0.022, a: 1 }, { f: 2560, t: 0.012, a: 0.6 }], 0.3, 0.0006);
  }),
  /** Somebody sits down on it, all at once, and lets a breath go. */
  "down.sits": fx(1000, -4, 2, (t) => {
    t.band(0, 0.12, { f: [500, 800], q: 0.7, peak: 0.25, rough: 0.7 });
    t.thump(0.12, 62, 0.3, 1.1);
    t.strike(0.12, timber(94, 0.14), 0.9, 0.008);
    t.breath(0.34, 0.5, { peak: 0.45 });
  }),
  /** Nothing in it was hard. */
  "down.wet": fx(560, -6, 3, (t) => {
    t.strike(0.02, [{ f: 148, t: 0.05, a: 1 }, { f: 330, t: 0.03, a: 0.6 }], 0.9, 0.005, 0.6);
    t.band(0.02, 0.09, { f: [1100, 380], q: 0.8, peak: 0.6, shape: (u) => (1 - u) ** 1.6 });
    t.wet(0.03, 0.4, { f: [520, 170], peak: 0.8, bubbles: 6, shape: (u) => (1 - u) ** 1.3 });
  }),
  /** Long dry legs, one after another; the last is hardly a sound. */
  "down.thin": fx(900, -9, 2, (t) => {
    for (let i = 0; i < 7; i++) t.strike(0.27 * (1 - (1 - i / 7) ** 1.7), [{ f: t.between(560, 900), t: 0.028, a: 1 }, { f: 2100, t: 0.009, a: 0.4 }], 0.5 + 0.05 * i, 0.0006);
    t.strike(0.27, hollow(330, 0.05), 1, 0.0014);
    t.creak(0.34, 0.4, { slips: [34, 12], body: horn(620, 0.02), peak: 0.35, rise: 0.1, fall: 0.6 });
  }),
  /** A small dry one on a hard floor, and its legs fold. */
  "down.light": fx(620, -6, 3, (t) => {
    t.crack(0, { f: 1300, bits: 4, spread: 0.05, peak: 0.45, give: 0.4 });
    t.strike(0.09, hollow(250, 0.07), 0.9, 0.0016);
    t.strike(0.092, timber(190, 0.05), 0.5, 0.0016);
    for (let i = 0, at = 0.18; i < 6; i++) t.strike((at += 0.03 + 0.012 * i), horn(t.between(1300, 2100), 0.014), 0.24 * (1 - i / 8), 0.0004);
  }),
  /** Somebody in plate, or a large beast: over, down on it flat, and then the plates one after another. */
  "down.floor": fx(1200, -2, 2, (t) => {
    t.crack(0, { f: 700, bits: 5, spread: 0.07, peak: 0.4, give: 0.6 });
    t.thump(0.12, 54, 0.36, 1.2);
    t.strike(0.12, hollow(96, 0.2), 1.1, 0.003);
    t.strike(0.122, timber(84, 0.16), 0.8, 0.004);
    for (let i = 0; i < 8; i++) t.strike(0.2 + 0.5 * (i / 8) ** 1.3, plate(t.between(240, 480), 0.05), 0.42 * (1 - i / 10), 0.001);
    t.trunks(-17);
  }),
} as const;
