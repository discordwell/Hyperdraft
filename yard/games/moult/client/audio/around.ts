// What goes before a blow and what comes after it. A blow is heard in three places: whoever strikes draws back, in what
// they have on; it lands (blows.ts); and what it knocked off the other comes down, by what that one is made of. Where
// each goes is the picture's own time (stage/blows.ts), and how much falls is the blow's weight (cues.ts).

import { fx, ground, hollow, horn, plate, swell, timber } from "./matter.ts";
import type { Take } from "./matter.ts";

/** Plates that close up as a back bends: one on the next, each a little higher. */
function lap(t: Take, dur: number, f: number, n: number, peak: number): void {
  for (let i = 0; i < n; i++) {
    const u = i / n, at = dur * (0.1 + 0.8 * u) + t.between(0, 0.008);
    t.strike(at, plate(t.vary(f * (1 + 0.5 * u), 0.05), 0.022), peak * (0.45 + 0.55 * u) * t.between(0.6, 1), 0.0009, 0.4);
  }
}
/** Pieces that come down one after another, the first the greatest, each with a bounce in it. */
function pieces(t: Take, n: number, over: number, one: (at: number, size: number) => void): void {
  for (let i = 0; i < n; i++) {
    const u = i / Math.max(1, n), at = over * u ** 1.25 + t.between(0, 0.02), size = (1 - 0.65 * u) * t.between(0.6, 1);
    one(at, size);
    if (i % 2 === 0) one(at + t.between(0.05, 0.085), size * 0.4);
  }
}

export const AROUND = {
  // ---- she draws back ----
  /** In plate, for the small claw: a shoulder's worth of it. */
  "draws.plate": fx(160, -8, 4, (t) => {
    lap(t, 0.09, t.vary(760, 0.05), 3, 0.9);
    t.creak(0, 0.09, { slips: [120, 260], body: plate(1250, 0.012), peak: 0.35, rise: 0.4, fall: 0.3 });
  }),
  /** With all her weight on the back foot: the whole suit of it, and the heel in the leaves. */
  "draws.suit": fx(380, -9, 3, (t) => {
    t.strike(0, ground(108), 0.4, 0.004);
    t.grains(0.004, 0.12, { rate: 700, f: [1300, 3400], peak: 0.3, shape: (u) => (1 - u) ** 2 });
    lap(t, 0.26, t.vary(430, 0.05), 6, 0.8);
    t.creak(0.02, 0.26, { slips: [44, 130], body: plate(700, 0.022), peak: 0.5, rise: 0.6, fall: 0.2 });
  }),
  /** With nothing on but her own skin: linen, near enough, and a bare sole that turns. */
  "draws.bare": fx(260, -18, 4, (t) => {
    t.band(0, 0.2, { f: [900, 2100], q: 0.7, peak: 0.8, shape: (u) => swell(u, 0.6, 0.3), rough: 0.6 });
    t.grains(0.01, 0.14, { rate: 420, f: [1200, 2800], peak: 0.3, shape: (u) => swell(u, 0.2, 0.6) });
  }),

  // ---- they draw back ----
  /** Six feet that take hold, and a body let down between them. */
  "sets.legs": fx(260, -13, 4, (t) => {
    let at = 0;
    for (let i = 0; i < 5; i++) t.strike((at += t.between(0.018, 0.036)), horn(t.vary(1250 - 90 * i, 0.1), 0.014), 0.7 * t.between(0.5, 1), 0.0005, 0.4);
    t.creak(0.05, 0.15, { slips: [90, 210], body: hollow(620, 0.03), peak: 0.4, rise: 0.6, fall: 0.2 });
  }),
  /** Heavy plate that leans away. */
  "sets.plates": fx(320, -11, 3, (t) => {
    lap(t, 0.22, t.vary(330, 0.05), 5, 0.8);
    t.creak(0, 0.24, { slips: [30, 92], body: plate(470, 0.03), peak: 0.6, rise: 0.6, fall: 0.2 });
  }),
  /** A coat, an apron, a sleeve: the arm in it goes up. */
  "sets.cloth": fx(280, -17, 4, (t) => {
    t.band(0, 0.13, { f: [620, 1500], q: 0.6, peak: 0.8, shape: (u) => swell(u, 0.5, 0.3), rough: 0.7 });
    t.band(0.11, 0.08, { f: [2100, 1300], q: 0.8, peak: 0.45, shape: (u) => swell(u, 0.1, 0.7) });
    t.strike(0.03, timber(150, 0.04), 0.25, 0.005);
  }),
  /** Something soft that gathers itself up. */
  "sets.soft": fx(260, -17, 3, (t) => {
    t.wet(0, 0.2, { f: [300, 620], peak: 0.8, bubbles: 3, shape: (u) => swell(u, 0.6, 0.25) });
  }),

  // ---- what falls: a little of it, and a good deal ----
  /** Bits of a beetle, dry as a pod, on leaves. */
  "chips.chitin": fx(330, -13, 4, (t) => pieces(t, 3, 0.14, (at, size) => t.strike(at, horn(t.between(1500, 2700), 0.014), size, 0.0004, 0.5))),
  "falls.chitin": fx(760, -9, 3, (t) => {
    pieces(t, 9, 0.42, (at, size) => t.strike(at, hollow(t.between(640, 1500), 0.03), size, 0.0005, 0.4));
    t.grains(0.02, 0.5, { rate: 700, f: [1500, 4200], peak: 0.28, shape: (u) => (1 - u) ** 2 });
  }),
  /** Thick plate, that breaks as slate does: flat, and it slaps down. */
  "chips.slate": fx(360, -12, 4, (t) => pieces(t, 3, 0.15, (at, size) => t.strike(at, plate(t.between(820, 1500), 0.026), size, 0.0006, 0.4))),
  "falls.slate": fx(860, -10, 3, (t) => {
    pieces(t, 7, 0.44, (at, size) => { t.strike(at, plate(t.between(420, 900), 0.045), size, 0.0008, 0.35); t.strike(at + 0.003, ground(t.between(110, 170)), 0.35 * size, 0.003); });
    t.grains(0.05, 0.5, { rate: 500, f: [1300, 3600], peak: 0.2, shape: (u) => (1 - u) ** 2 });
  }),
  /** Chalk: it runs more than it falls. */
  "chips.chalk": fx(320, -13, 3, (t) => {
    t.grains(0, 0.26, { rate: 520, f: [1600, 4200], peak: 0.8, size: 0.0006, shape: (u) => (1 - u) ** 1.8 });
    t.strike(0.05, ground(210), 0.5, 0.001, 0.5);
  }),
  "falls.chalk": fx(820, -12, 3, (t) => {
    t.grains(0, 0.72, { rate: 1500, f: [1300, 4400], peak: 0.7, size: 0.0007, shape: (u) => swell(u, 0.08, 0.85) });
    pieces(t, 5, 0.34, (at, size) => t.strike(at, [...ground(t.between(130, 230)), { f: t.between(500, 900), t: 0.03, a: 0.5 }], size, 0.0012, 0.4));
  }),
  /** What has no shell drips. */
  "chips.wet": fx(300, -18, 4, (t) => {
    for (let i = 0; i < 3; i++) t.bubble(0.03 + 0.075 * i + t.between(0, 0.03), t.between(620, 1300), 0.6 * (1 - 0.22 * i), 1.5);
    t.wet(0, 0.09, { f: [700, 420], peak: 0.35, bubbles: 1 });
  }),
  "falls.wet": fx(640, -14, 3, (t) => {
    t.wet(0, 0.34, { f: [820, 300], peak: 0.8, bubbles: 7, shape: (u) => (1 - u) ** 1.4 });
    t.strike(0.02, [{ f: 190, t: 0.05, a: 1 }], 0.5, 0.004, 0.3);
    for (let i = 0; i < 6; i++) t.bubble(0.12 + 0.07 * i + t.between(0, 0.04), t.between(480, 1200), 0.45 * (1 - i / 8), 1.5);
  }),
  /** A coat settles on whoever is in it; and he puts a foot back for it. */
  "chips.cloth": fx(260, -20, 3, (t) => t.band(0, 0.2, { f: [1500, 620], q: 0.6, peak: 0.8, shape: (u) => swell(u, 0.15, 0.7), rough: 0.7 })),
  "falls.cloth": fx(520, -14, 3, (t) => {
    t.band(0, 0.26, { f: [1600, 480], q: 0.6, peak: 0.8, shape: (u) => swell(u, 0.1, 0.7), rough: 0.7 });
    for (const [at, size] of [[0.06, 1], [0.27, 0.6]] as const) { t.strike(at, timber(t.vary(96, 0.05), 0.07), size, 0.005, 0.2); t.band(at, 0.05, { f: [900, 500], q: 0.8, peak: 0.3 * size, shape: (u) => (1 - u) ** 2 }); }
  }),
  /** A buckle, a rivet, a plate that somebody made: the only thing here that was ever in a fire, and still it does not ring. */
  "chips.brass": fx(380, -18, 3, (t) => pieces(t, 2, 0.13, (at, size) => t.strike(at, [{ f: t.between(1750, 2300), t: 0.09, a: 1 }, { f: t.between(3900, 4700), t: 0.05, a: 0.5 }, { f: t.between(6100, 7000), t: 0.03, a: 0.3 }], size, 0.0005, 0.3))),
  "falls.brass": fx(780, -13, 3, (t) => pieces(t, 5, 0.4, (at, size) => {
    t.strike(at, [{ f: t.between(780, 1200), t: 0.1, a: 1 }, { f: t.between(2100, 2900), t: 0.07, a: 0.6 }, { f: t.between(4300, 5600), t: 0.04, a: 0.35 }], size, 0.0007, 0.3);
    t.strike(at + 0.002, ground(140), 0.3 * size, 0.003);
  })),
  /** Hers: thin blue enamel off the plate, in flakes. */
  "chips.paint": fx(320, -13, 4, (t) => pieces(t, 4, 0.16, (at, size) => t.strike(at, plate(t.between(2100, 3800), 0.012), size, 0.0003, 0.6))),
} as const;
