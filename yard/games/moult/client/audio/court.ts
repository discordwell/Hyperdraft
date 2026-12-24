// What is heard at the King's: stone, a very large body under it, and people of rank doing one thing each, exactly.

import { fx, ground, hollow, horn, plate, swell, timber } from "./matter.ts";
import type { Body, Take } from "./matter.ts";

const stone: Body = [{ f: 210, t: 0.03, a: 1 }, { f: 520, t: 0.02, a: 0.8 }, { f: 1340, t: 0.01, a: 0.5 }];
/** Lime in vinegar: it seethes, finely, and does not stop at once. */
const seethes = (t: Take, at: number, dur: number, peak: number): void => {
  t.grains(at, dur, { rate: 3800, f: [2400, 6200], size: 0.00022, peak, shape: (u) => swell(u, 0.08, 0.8) });
  t.band(at, dur, { f: [5200, 3400], q: 0.6, peak: peak * 0.25, rough: 0.6, shape: (u) => swell(u, 0.08, 0.8) });
};
/** The inside of a cask, knocked on. */
const cask = (f: number): Body => [{ f, t: 0.16, a: 1 }, { f: f * 1.72, t: 0.09, a: 0.8 }, { f: f * 3.1, t: 0.05, a: 0.4 }];

export const COURT = {
  // ---- the Vinegaroon ----
  "vinegaroon.voice": fx(820, -10, 2, (t) => {
    t.creak(0, 0.4, { slips: [28, 60], body: horn(270, 0.05), peak: 0.7, rise: 0.4, fall: 0.2 });
    t.band(0.44, 0.09, { f: [1800, 4200], q: 1.2, peak: 0.6, shape: (u) => u * u });
    t.strike(0.53, horn(2400, 0.008), 0.6, 0.0002);
  }),
  /** The tail goes up, and then it comes from the wrong end, over its back. */
  "vinegaroon.sprays": fx(860, -6, 2, (t) => {
    t.creak(0, 0.3, { slips: [40, 90], body: horn(270, 0.04), peak: 0.5, rise: 0.5, fall: 0.1 });
    t.band(0.33, 0.34, { f: [3200, 1500], q: 0.7, peak: 0.9, rough: 0.3, shape: (u) => swell(u, 0.06, 0.4) });
  }),
  /** Struck, it goes off at once (stage/told.ts SQUIRTS): no creak before it, a short wet spurt 150 ms in, and at 300 it is on her shell and bites into the wax. */
  "vinegaroon.squirts": fx(600, -7, 3, (t) => {
    t.band(0.145, 0.16, { f: [2300, 1100], q: 0.7, peak: 0.8, rough: 0.6, shape: (u) => swell(u, 0.06, 0.5) });
    t.wet(0.15, 0.15, { f: [900, 520], peak: 0.7, bubbles: 7, shape: (u) => swell(u, 0.08, 0.5) });
    t.strike(0.3, [{ f: 240, t: 0.02, a: 1 }, { f: 690, t: 0.012, a: 0.7 }], 0.5, 0.004, 0.5);
    t.wet(0.3, 0.1, { f: [1300, 700], peak: 0.7, bubbles: 6 });
    seethes(t, 0.31, 0.24, 0.22);
  }),
  /** It has landed, and goes on working. */
  "vinegaroon.burns": fx(1050, -4, 2, (t) => {
    t.band(0, 0.09, { f: [1900, 700], q: 0.6, peak: 0.8, shape: (u) => (1 - u) ** 1.5 });
    t.strike(0, plate(420, 0.04), 0.5, 0.003);
    seethes(t, 0.03, 0.95, 0.7);
  }),
  /** Two arms like a pair of tongs, and you are what is in them. */
  "vinegaroon.claws": fx(480, -1, 2, (t) => {
    t.strike(0, horn(206, 0.07), 1, 0.001);
    t.strike(0.01, horn(222, 0.07), 0.9, 0.001);
    t.crack(0.012, { f: 720, bits: 6, spread: 0.09, peak: 0.7, give: 0.8 });
    t.creak(0.05, 0.24, { slips: [110, 48], body: plate(430, 0.02), peak: 0.5, rise: 0.1, fall: 0.5 });
    t.thump(0, 66, 0.24, 1);
  }),
  "sours": fx(700, -12, 3, (t) => { seethes(t, 0, 0.62, 0.9); t.crack(0.2, { f: 2100, bits: 3, spread: 0.2, peak: 0.25, give: 0.1 }); }),

  // ---- the Gentlemen of the Seam ----
  "louse.voice": fx(620, -11, 3, (t) => {
    t.wet(0, 0.4, { f: [300, 430], peak: 0.8, bubbles: 5 });
    for (let i = 0; i < 4; i++) t.strike(0.38 + 0.04 * i, horn(t.between(1100, 1500), 0.014), 0.45, 0.0003);
  }),
  /** Six hooks, and the weight comes on to them. */
  "louse.hooks": fx(360, -5, 3, (t) => {
    for (const at of [0, 0.016, 0.035]) t.strike(at, horn(t.between(920, 1180), 0.02), 0.8, 0.0003);
    t.thump(0, 92, 0.13, 0.7);
    t.wet(0.03, 0.2, { f: [480, 300], peak: 0.5, bubbles: 3 });
  }),
  "louse.drinks": fx(900, -8, 2, (t) => { for (const [at, f] of [[0, 330], [0.24, 300], [0.5, 262]] as const) { t.wet(at, 0.16, { f: [f, f * 1.7], peak: 0.8, bubbles: 2, shape: (u) => swell(u, 0.7, 0.1) }); t.bubble(at + 0.17, f * 0.8, 0.8, 1.25); } }),

  // ---- the Courser ----
  /** Flat out, and then not moving at all. */
  "courser.voice": fx(640, -9, 3, (t) => {
    for (let i = 0; i < 22; i++) t.strike(0.0165 * i, [{ f: t.between(620, 900), t: 0.012, a: 1 }, { f: 2100, t: 0.006, a: 0.5 }], 0.35 + 0.03 * i, 0.0004);
    t.band(0.35, 0.09, { f: [1800, 900], q: 0.7, peak: 0.4, rough: 0.7 });
    t.strike(0.5, horn(1500, 0.012), 0.5, 0.0003);
  }),
  /** It has found you again. */
  "courser.seen": fx(340, -7, 1, (t) => { t.strike(0, horn(700, 0.03), 0.9, 0.0003); t.strike(0.09, horn(745, 0.03), 1, 0.0003); t.band(0.1, 0.18, { f: [900, 2200], q: 0.8, peak: 0.3, shape: (u) => u }); }),
  "courser.bites": fx(260, -4, 4, (t) => {
    t.band(0, 0.14, { f: [2300, 700], q: 0.8, peak: 0.4, shape: (u) => (1 - u) ** 1.5 });
    t.strike(0, horn(640, 0.03), 1, 0.0002);
    t.crack(0.002, { f: 1200, bits: 3, spread: 0.03, peak: 0.6, give: 0.7 });
    t.thump(0, 94, 0.11, 0.6);
  }),

  // ---- the Doorhead ----
  "door.shuts": fx(560, -5, 2, (t) => { t.band(0, 0.1, { f: [240, 480], q: 1, peak: 0.4, shape: (u) => u }); t.strike(0.1, cask(104), 1, 0.004); t.strike(0.104, stone, 0.6, 0.002); }),
  "door.voice": fx(700, -9, 2, (t) => { for (const at of [0, 0.17, 0.42]) t.strike(at, cask(168), 0.8, 0.0018); }),
  "door.butts": fx(520, 0, 2, (t) => {
    t.strike(0, cask(92), 1.2, 0.003);
    t.strike(0.002, plate(300, 0.07), 0.8, 0.0012);
    t.thump(0, 58, 0.32, 1.2);
    t.strike(0.24, cask(112), 0.35, 0.004);
  }),
  /** Inwards; and the lid last, which takes its time. */
  "door.falls": fx(1700, 0, 1, (t) => {
    t.creak(0, 0.26, { slips: [18, 60], body: cask(150), peak: 0.6, rise: 0.8, fall: 0.05 });
    t.thump(0.28, 50, 0.5, 1.3);
    t.strike(0.28, cask(80), 1.2, 0.004);
    t.strike(0.283, stone, 0.6, 0.002);
    for (let i = 0, at = 0.62; i < 9; i++) t.strike((at += 0.14 * 0.82 ** i), cask(176), 0.55 * (1 - i / 12), 0.002);
  }),

  // ---- the Master Gunner ----
  /** One more tooth of the catch, and it was tight already. */
  "gun.loads": fx(980, -7, 2, (t) => {
    t.creak(0, 0.66, { slips: [16, 74], body: [...horn(196, 0.07), ...timber(330, 0.05)], peak: 0.9, rise: 0.85, fall: 0.03 });
    t.strike(0.68, horn(540, 0.05), 1, 0.0003);
    t.strike(0.69, hollow(150, 0.08), 0.5, 0.001);
  }),
  /** A click, everything jumps, and then the noise. */
  "gun.fires": fx(1450, 3, 1, (t) => {
    t.strike(0, horn(900, 0.02), 0.5, 0.0002);
    t.thump(0.02, 50, 0.6, 1.7);
    t.band(0.02, 0.2, { f: [2200, 240], q: 0.4, peak: 1, shape: (u) => (1 - u) ** 2.4 });
    t.strike(0.02, [{ f: 180, t: 0.1, a: 1 }, { f: 420, t: 0.06, a: 0.8 }, { f: 1050, t: 0.02, a: 0.6 }], 1, 0.0006, 0.5);
    for (let i = 0; i < 9; i++) t.strike(0.17 + 0.7 * (i / 9) ** 1.3, i % 3 === 0 ? plate(t.between(280, 520), 0.05) : stone, 0.35 * (1 - i / 11), 0.001);
    t.trunks(-9);
  }),
  /** It goes off into the ceiling, he goes down, and the ceiling comes after him, a little of it. */
  "gun.falls": fx(2000, 3, 1, (t) => {
    t.thump(0.04, 52, 0.4, 1.1);
    t.band(0.04, 0.2, { f: [2200, 240], q: 0.4, peak: 0.8, shape: (u) => (1 - u) ** 2.4 });
    t.thump(0.36, 50, 0.5, 1.5);
    t.strike(0.36, hollow(92, 0.22), 1.2, 0.003);
    t.strike(0.364, stone, 0.8, 0.002);
    for (let i = 0; i < 14; i++) t.strike(0.6 + 1.1 * (i / 14) ** 1.2, i % 4 === 0 ? plate(t.between(280, 520), 0.05) : stone, 0.4 * (1 - i / 17) * t.between(0.5, 1), 0.0016);
    t.trunks(-10);
  }),

  // ---- the Barber-Surgeon ----
  "barber.voice": fx(620, -12, 3, (t) => { for (const at of [0, 0.13, 0.19, 0.41]) { t.strike(at, horn(2050, 0.011), 0.7, 0.0002); t.strike(at + 0.028, horn(1760, 0.012), 0.5, 0.0002); } }),
  /** One snip. It is put in a dish. */
  "barber.trims": fx(760, -5, 2, (t) => {
    t.strike(0, horn(1350, 0.02), 0.9, 0.0002);
    t.crack(0.004, { f: 1500, bits: 2, spread: 0.02, peak: 0.6, give: 0.3 });
    t.wet(0.02, 0.1, { f: [900, 600], peak: 0.35, bubbles: 1 });
    t.strike(0.46, [{ f: 690, t: 0.05, a: 1 }, { f: 1480, t: 0.03, a: 0.6 }, { f: 2510, t: 0.015, a: 0.3 }], 0.7, 0.0012);
    t.strike(0.55, [{ f: 700, t: 0.04, a: 1 }], 0.25, 0.0012);
  }),
  /** In, through and drawn tight, three times. */
  "barber.sews": fx(1150, -7, 2, (t) => {
    for (const [at, f] of [[0, 620], [0.34, 660], [0.68, 700]] as const) {
      t.crack(at, { f: 1900, bits: 2, spread: 0.012, peak: 0.8, give: 0.2 });
      t.creak(at + 0.05, 0.22, { slips: [150, 340], body: [{ f, t: 0.012, a: 1 }, { f: f * 2.4, t: 0.007, a: 0.6 }], peak: 0.7, rise: 0.6, fall: 0.05 });
    }
  }),
  /** All of it out at once. */
  "barber.seam": fx(620, -3, 1, (t) => {
    for (let i = 0; i < 9; i++) t.crack(0.026 * i, { f: 1500 - 70 * i, bits: 2, spread: 0.014, peak: 0.6 + 0.04 * i, give: 0.5 });
    t.creak(0, 0.26, { slips: [120, 300], body: [{ f: 420, t: 0.02, a: 1 }, { f: 960, t: 0.01, a: 0.6 }], peak: 0.7, rise: 0.7, fall: 0.05 });
    t.wet(0.24, 0.2, { f: [620, 340], peak: 0.7, bubbles: 3 });
    t.thump(0.24, 88, 0.14, 0.7);
  }),
  "barber.razor": fx(400, -1, 2, (t) => {
    t.band(0, 0.1, { f: [4200, 2400], q: 1.4, peak: 0.6, shape: (u) => (1 - u) ** 1.2 });
    t.crack(0.012, { f: 980, bits: 3, spread: 0.05, peak: 1, give: 0.9 });
    t.thump(0.01, 84, 0.16, 0.8);
    t.wet(0.03, 0.2, { f: [760, 420], peak: 0.5, bubbles: 3 });
  }),
  /** The tongs, the scissors and the small knife, in the dish, in that order; and then himself. */
  "barber.falls": fx(1700, -5, 1, (t) => {
    const dish: Body = [{ f: 690, t: 0.05, a: 1 }, { f: 1480, t: 0.03, a: 0.6 }, { f: 2510, t: 0.015, a: 0.3 }];
    for (const [at, a] of [[0, 0.5], [0.3, 0.45], [0.55, 0.35]] as const) t.strike(at, dish, a, 0.001);
    t.band(0.72, 0.2, { f: [600, 900], q: 0.7, peak: 0.2, rough: 0.7 });
    t.thump(0.92, 74, 0.24, 1.2);
    t.strike(0.92, stone, 0.6, 0.006);
    t.strike(0.93, plate(420, 0.05), 0.5, 0.002);
  }),

  // ---- the Taster ----
  "taster.voice": fx(900, -10, 2, (t) => {
    t.wet(0, 0.09, { f: [900, 1500], peak: 0.6, bubbles: 1 });
    t.wet(0.17, 0.08, { f: [980, 1600], peak: 0.5, bubbles: 1 });
    t.throat(0.36, 0.4, { f: [124, 150], mouth: 270, peak: 0.7 });
  }),
  /** He has had it. */
  "taster.ate": fx(560, -5, 2, (t) => {
    t.band(0, 0.08, { f: [1700, 700], q: 0.9, peak: 0.6, rough: 0.5 });
    t.strike(0.09, horn(620, 0.02), 0.6, 0.0008);
    t.wet(0.13, 0.13, { f: [520, 300], peak: 0.7, bubbles: 2 });
    t.bubble(0.29, 190, 1, 1.35);
  }),
  "taster.fork": fx(260, -3, 3, (t) => {
    for (const at of [0, 0.007]) t.strike(at, [{ f: 1180, t: 0.02, a: 1 }, { f: 2420, t: 0.01, a: 0.6 }], 0.8, 0.0002);
    t.crack(0.008, { f: 1050, bits: 3, spread: 0.03, peak: 0.6, give: 0.9 });
    t.thump(0.004, 88, 0.14, 0.8);
  }),

  // ---- the Headsman ----
  /** It rocks, and something in the long neck goes over the same place each time. */
  "headsman.voice": fx(1500, -9, 2, (t) => { for (const [at, up] of [[0, 1], [0.7, 0.92]] as const) { t.creak(at, 0.6, { slips: [13 * up, 21 * up], body: horn(360 * up, 0.045), peak: 0.8, rise: 0.4, fall: 0.4 }); } t.strike(1.34, horn(980, 0.016), 0.35, 0.0004); }),
  "headsman.strikes": fx(640, 2, 1, (t) => {
    t.strike(0, horn(420, 0.05), 1.2, 0.00015);
    for (let i = 0; i < 7; i++) t.strike(0.004 + 0.005 * i, plate(700 + 60 * i, 0.02), 0.6, 0.0003);
    t.crack(0.012, { f: 560, bits: 8, spread: 0.12, peak: 0.9, give: 1 });
    t.thump(0, 62, 0.3, 1.2);
  }),
  /** Both arms are shut on you, and it eats. */
  "headsman.holds": fx(420, -1, 3, (t) => {
    t.strike(0, horn(520, 0.045), 0.9, 0.0003);
    t.creak(0.006, 0.26, { slips: [160, 70], body: plate(520, 0.02), peak: 0.7, rise: 0.08, fall: 0.4 });
    t.crack(0.09, { f: 880, bits: 5, spread: 0.1, peak: 0.6, give: 0.7 });
    t.thump(0, 84, 0.16, 0.8);
  }),
  "headsman.takes": fx(1300, 2, 1, (t) => {
    t.creak(0, 0.36, { slips: [22, 130], body: plate(330, 0.05), peak: 0.8, rise: 0.8, fall: 0.03 });
    t.crack(0.37, { f: 360, bits: 9, spread: 0.12, peak: 1.2, give: 1 });
    t.wet(0.39, 0.3, { f: [520, 260], peak: 0.6, bubbles: 5 });
    for (const [at, a] of [[0.78, 0.8], [0.94, 0.5], [1.03, 0.3]] as const) t.strike(at, stone, a, 0.004);
  }),

  // ---- the Petitioner ----
  /** Two feelers that are never still. It has been here for years. */
  "petitioner.voice": fx(860, -13, 3, (t) => { for (let i = 0; i < 8; i++) t.band(0.09 * i, 0.07, { f: i % 2 === 0 ? [900, 1500] : [1400, 860], q: 1.6, peak: 0.6, shape: (u) => swell(u, 0.4, 0.4) }); t.wet(0.2, 0.3, { f: [420, 520], peak: 0.25, bubbles: 2 }); }),
  "petitioner.fastens": fx(560, -2, 1, (t) => {
    t.band(0, 0.06, { f: [700, 2400], q: 1, peak: 0.6, shape: (u) => u * u });
    t.strike(0.06, horn(860, 0.025), 1, 0.0002);
    t.strike(0.1, horn(910, 0.025), 1, 0.0002);
    t.wet(0.1, 0.34, { f: [560, 340], peak: 0.9, bubbles: 6 });
  }),

  // ---- hard fights ----
  /** A good edge, one-handed, on plate. Nothing rings. */
  "sword": fx(420, -1, 3, (t) => {
    t.strike(0, [{ f: 560, t: 0.03, a: 1 }, { f: 1310, t: 0.02, a: 0.8 }, { f: 2700, t: 0.009, a: 0.4 }], 0.9, 0.0003);
    t.crack(0.003, { f: 760, bits: 5, spread: 0.07, peak: 0.8, give: 0.9 });
    t.thump(0, 72, 0.2, 0.9);
  }),
  "aubrey.voice": fx(1200, -10, 2, (t) => { t.breath(0, 0.5, { into: true, peak: 0.4 }); t.breath(0.55, 0.55, { peak: 0.5, voice: 0.12 }); t.strike(1, plate(240, 0.06), 0.4, 0.003); }),
  /** He gives it air, as she would her eggs. */
  "aubrey.fans": fx(1550, -10, 1, (t) => { for (let i = 0; i < 5; i++) { t.band(0.26 * i, 0.2, { f: [260, 520], q: 0.8, peak: 0.6, shape: (u) => swell(u, 0.5, 0.4) }); t.wet(0.26 * i + 0.13, 0.1, { f: [330, 260], peak: 0.35, bubbles: 1 }); } }),
  "sac.voice": fx(900, -11, 2, (t) => { t.wet(0, 0.7, { f: [170, 240], peak: 0.9, bubbles: 8, shape: (u) => swell(u, 0.5, 0.4) }); t.thump(0.3, 62, 0.2, 0.3); }),
  "boxer.voice": fx(1000, -10, 2, (t) => {
    for (const at of [0, 0.11, 0.36, 0.47]) t.band(at, 0.08, { f: [900, 500], q: 0.7, peak: 0.6, rough: 0.6 });
    t.band(0.66, 0.1, { f: [1300, 2600], q: 1, peak: 0.45, shape: (u) => u });
    t.throat(0.76, 0.08, { f: [150, 128], mouth: 560, peak: 0.3 });
  }),
  /** She does not need to hit you with it. She puts it on you. */
  "boxer.dabs": fx(520, -3, 3, (t) => { t.wet(0, 0.12, { f: [600, 380], peak: 0.9, bubbles: 3, shape: (u) => (1 - u) ** 1.4 }); t.strike(0, [{ f: 240, t: 0.05, a: 1 }], 0.8, 0.005); t.thump(0, 80, 0.18, 0.8); seethes(t, 0.06, 0.38, 0.4); }),
  /** The other hand, open, and what is in it is alive. */
  "boxer.slaps": fx(420, -2, 2, (t) => {
    t.band(0, 0.06, { f: [1900, 600], q: 0.6, peak: 0.9, shape: (u) => (1 - u) ** 1.8 });
    t.thump(0, 86, 0.16, 0.9);
    t.wet(0.01, 0.2, { f: [700, 330], peak: 0.7, bubbles: 4 });
    seethes(t, 0.06, 0.28, 0.35);
  }),
  /** One is dead, so the other is pulled in two. */
  "boxer.tears": fx(900, -3, 1, (t) => { t.creak(0, 0.4, { slips: [90, 220], body: [{ f: 380, t: 0.02, a: 1 }, { f: 890, t: 0.012, a: 0.7 }], peak: 0.8, rise: 0.8, fall: 0.04, loose: 0.4 }); t.wet(0.1, 0.6, { f: [360, 700], peak: 1, bubbles: 9 }); t.strike(0.42, [{ f: 170, t: 0.05, a: 1 }], 0.6, 0.004); }),
  /** A leg as thick as an oak comes down his own back with a brush on the end of it. */
  "king.scratches": fx(2300, 2, 1, (t) => {
    t.thump(0, 40, 0.8, 1.6);
    t.strike(0, hollow(70, 0.3), 1, 0.006);
    t.band(0.06, 1.7, { f: [900, 420], q: 0.5, peak: 0.6, rough: 0.7, shape: (u) => swell(u, 0.08, 0.5) });
    t.grains(0.06, 1.7, { rate: 1500, f: [500, 2300], size: 0.0009, peak: 0.6, shape: (u) => swell(u, 0.08, 0.5) });
    t.creak(0.06, 1.5, { slips: [30, 17], body: hollow(96, 0.16), peak: 0.6, rise: 0.1, fall: 0.5 });
    t.trunks(-11);
  }),
  /** Somewhere over you a joint as big as a house begins to bend. */
  "king.bends": fx(1700, -4, 2, (t) => {
    t.creak(0, 1.4, { slips: [6, 14], body: hollow(62, 0.4), peak: 0.9, rise: 0.7, fall: 0.2 });
    t.band(0.4, 1.1, { f: [140, 300], q: 0.7, peak: 0.4, shape: (u) => swell(u, 0.7, 0.2) });
    t.trunks(-12);
  }),

  // ---- the King's Tongue ----
  /** An order. The room groans it, a little late. */
  "tongue.orders": fx(1300, -3, 3, (t) => {
    t.throat(0, 0.9, { f: [58, 47], mouth: 270, peak: 0.9 });
    t.throat(0.02, 0.85, { f: [87, 70], mouth: 480, peak: 0.45 });
    t.wet(0, 0.9, { f: [260, 180], peak: 0.4, bubbles: 7 });
    t.trunks(-8);
  }),
  "tongue.licks": fx(900, 0, 2, (t) => {
    t.wet(0, 0.5, { f: [200, 560], peak: 1, bubbles: 10, shape: (u) => swell(u, 0.2, 0.4) });
    t.thump(0.05, 52, 0.4, 1.2);
    t.creak(0.1, 0.4, { slips: [120, 200], body: plate(480, 0.02), peak: 0.4, loose: 0.3 });
  }),
  "tongue.swells": fx(1200, -7, 1, (t) => { t.wet(0, 1, { f: [140, 300], peak: 1, bubbles: 12, shape: (u) => swell(u, 0.7, 0.15) }); t.creak(0.2, 0.8, { slips: [22, 48], body: [{ f: 260, t: 0.03, a: 1 }], peak: 0.5, rise: 0.8, fall: 0.1 }); }),
  /** It lets go. */
  "tongue.falls": fx(3400, 2, 1, (t) => {
    t.wet(0, 0.6, { f: [420, 220], peak: 0.6, bubbles: 8, shape: (u) => swell(u, 0.7, 0.1) });
    t.thump(0.58, 38, 0.9, 1.5);
    t.strike(0.58, [{ f: 96, t: 0.12, a: 1 }, { f: 214, t: 0.07, a: 0.6 }], 1, 0.008);
    t.wet(0.6, 1.1, { f: [300, 90], peak: 1, bubbles: 14, shape: (u) => (1 - u) ** 1.4 });
    t.throat(0.8, 1.9, { f: [54, 31], mouth: 250, peak: 0.6 });
    t.trunks(-8);
  }),
  /** Somebody has broken an order. Boots. */
  "guards": fx(900, -2, 1, (t) => {
    for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) { const at = 0.15 * i + t.between(0, 0.025); t.thump(at, 70, 0.14, 0.4); t.strike(at, plate(t.between(230, 360), 0.05), 0.5, 0.0014); }
  }),
  /** And the butts. */
  "guards.strike": fx(560, 1, 2, (t) => {
    t.strike(0, timber(150, 0.1), 1.1, 0.0015);
    t.strike(0.022, timber(166, 0.09), 0.8, 0.0015);
    t.crack(0.006, { f: 520, bits: 9, spread: 0.16, peak: 0.9, give: 1 });
    t.thump(0, 56, 0.34, 1.1);
  }),

  // ---- the Dowager ----
  "dowager.voice": fx(1250, -7, 2, (t) => {
    t.strike(0, timber(330, 0.08), 0.9, 0.0008);
    t.strike(0.001, stone, 0.6, 0.0008);
    t.band(0.25, 0.8, { f: [420, 300], q: 0.7, peak: 0.45, rough: 0.7 });
    for (let i = 0; i < 6; i++) t.strike(0.3 + 0.12 * i, plate(t.between(210, 300), 0.04), 0.35, 0.002);
  }),
  "dowager.stick": fx(420, 0, 2, (t) => { t.strike(0, timber(300, 0.07), 1.2, 0.0006); t.strike(0.002, plate(360, 0.07), 0.8, 0.0009); t.thump(0, 72, 0.22, 1); t.crack(0.003, { f: 700, bits: 4, spread: 0.06, peak: 0.5, give: 0.7 }); }),
  "dowager.skirts": fx(700, 0, 2, (t) => { t.band(0, 0.4, { f: [360, 700], q: 0.6, peak: 0.5, rough: 0.6 }); for (let i = 0; i < 5; i++) t.strike(0.05 + 0.05 * i, plate(t.between(160, 260), 0.08), 0.8, 0.002); t.thump(0.06, 54, 0.4, 1.2); }),
  /** It goes down the back all at once and she stands up out of it, wet, till a foot comes down; the old one is put aside after. */
  "dowager.climbs": fx(1700, 1, 2, (t) => {
    t.crack(0, { f: 340, bits: 16, spread: 0.3, peak: 1.2, give: 1 });
    t.creak(0.04, 0.6, { slips: [14, 60], body: hollow(110, 0.16), peak: 0.7, rise: 0.8, fall: 0.06 });
    t.wet(0.12, 0.7, { f: [260, 520], peak: 0.8, bubbles: 12 });
    t.strike(0.76, hollow(92, 0.2), 0.9, 0.004);
    t.trunks(-11);
  }),
  /** She sits down inside of herself, all of it settles, and then the stick. */
  "dowager.falls": fx(2500, 2, 1, (t) => {
    t.band(0, 0.42, { f: [420, 260], q: 0.7, peak: 0.45, rough: 0.7 });
    t.thump(0.44, 46, 0.6, 1.4);
    t.strike(0.44, hollow(74, 0.32), 1.2, 0.005);
    for (let i = 0; i < 11; i++) t.strike(0.5 + 0.9 * (i / 11) ** 1.3, plate(t.between(150, 340), 0.07), 0.55 * (1 - i / 14), 0.002);
    for (let i = 0, at = 1.42; i < 6; i++) { t.strike(at, timber(330, 0.07), 0.7 * (1 - i / 7), 0.0008); at += 0.2 * 0.68 ** i; }
    t.trunks(-13);
  }),

  // ---- the King at Nineteen ----
  "levers.voice": fx(1100, -7, 2, (t) => {
    t.creak(0, 0.36, { slips: [30, 90], body: hollow(150, 0.08), peak: 0.7, rise: 0.6, fall: 0.08 });
    t.strike(0.38, hollow(118, 0.2), 0.9, 0.002);
    t.throat(0.56, 0.12, { f: [128, 112], mouth: 430, peak: 0.3 });
    t.throat(0.7, 0.16, { f: [162, 140], mouth: 520, peak: 0.3 });
  }),
  "levers.claw": fx(740, 0, 1, (t) => {
    t.thump(0, 46, 0.5, 1.4);
    t.strike(0, hollow(84, 0.24), 1.2, 0.003);
    t.strike(0.004, plate(230, 0.1), 0.8, 0.001);
    t.crack(0.006, { f: 460, bits: 9, spread: 0.16, peak: 0.7, give: 0.9 });
  }),
  /** A visor as big as a shutter, with four men on the rope. */
  "levers.bites": fx(480, 0, 2, (t) => {
    t.strike(0, hollow(142, 0.12), 1, 0.0012);
    t.strike(0.003, plate(280, 0.08), 0.9, 0.0008);
    t.creak(0.03, 0.2, { slips: [90, 40], body: plate(380, 0.02), peak: 0.5, rise: 0.1, fall: 0.5 });
    t.thump(0, 64, 0.24, 0.9);
  }),
  /** A joint at a time; and there are men in there, who would like to be let out. */
  "levers.falls": fx(3800, 3, 1, (t) => {
    for (const [at, f, a] of [[0, 150, 0.5], [0.32, 128, 0.6], [0.58, 112, 0.7]] as const) { t.creak(Math.max(0, at - 0.12), 0.12, { slips: [60, 140], body: hollow(f, 0.08), peak: 0.4 * a }); t.strike(at, hollow(f, 0.2), a, 0.003); t.strike(at + 0.004, stone, 0.5 * a, 0.002); }
    t.thump(0.9, 38, 0.9, 1.7);
    t.strike(0.9, hollow(56, 0.45), 1.4, 0.005);
    t.crack(0.905, { f: 320, bits: 14, spread: 0.36, peak: 0.7, give: 1 });
    for (let i = 0; i < 12; i++) t.strike(1.1 + 1.2 * (i / 12) ** 1.2, plate(t.between(170, 420), 0.09), 0.5 * (1 - i / 15), 0.0014);
    for (const [at, f] of [[2.2, 128], [2.5, 164], [2.95, 141]] as const) t.throat(at, 0.2, { f: [f, f * 0.86], mouth: 470, peak: 0.3 });
    t.trunks(-10);
  }),
  "levers.legs": fx(420, -1, 3, (t) => { t.thump(0, 60, 0.26, 1.1); t.strike(0, hollow(104, 0.14), 1, 0.003); t.strike(0.002, stone, 0.6, 0.002); }),
  /** All three at once; so it goes down on its knees. */
  "levers.kneels": fx(1900, 1, 1, (t) => {
    for (const at of [0, 0.06, 0.13]) t.creak(at, 0.4, { slips: [40, 120], body: hollow(140 + 300 * at, 0.08), peak: 0.7, rise: 0.8, fall: 0.03 });
    for (const [at, f] of [[0.56, 84], [0.74, 92]] as const) { t.thump(at, 48, 0.4, 1.3); t.strike(at, hollow(f, 0.24), 1.1, 0.003); t.strike(at + 0.003, stone, 0.7, 0.002); }
    for (let i = 0; i < 9; i++) t.strike(0.8 + 0.08 * i, plate(t.between(230, 480), 0.06), 0.6 * (1 - i / 10), 0.0012);
    t.throat(1.45, 0.2, { f: [150, 118], mouth: 460, peak: 0.35 });
    t.trunks(-11);
  }),

  // ---- Perkin Loy ----
  /** Ropes. He is at the other end of them, and it does begin to move. */
  "loy.hauls": fx(1900, -4, 1, (t) => {
    for (let i = 0; i < 3; i++) t.creak(0.34 * i, 0.3, { slips: [36, 58], body: [{ f: 340, t: 0.02, a: 1 }, { f: 790, t: 0.012, a: 0.7 }], peak: 0.5, loose: 0.3 });
    t.creak(0.5, 1.1, { slips: [6, 13], body: hollow(58, 0.4), peak: 0.9, rise: 0.7, fall: 0.2 });
  }),
  "loy.arm": fx(1700, 1, 1, (t) => {
    t.thump(0, 38, 0.9, 2);
    t.strike(0, hollow(56, 0.4), 1.3, 0.005);
    t.strike(0.006, ground(58), 1, 0.006);
    t.crack(0.01, { f: 300, bits: 14, spread: 0.4, peak: 0.9, give: 1 });
    for (let i = 0; i < 8; i++) t.strike(0.3 + 0.12 * i, stone, 0.5 * (1 - i / 9), 0.002);
    t.trunks(-9);
  }),
  // The shell she broke stands there with nobody in it until she ends her turn, and then comes down on her (2026-12-23, the lead).
  // It is heard to lean from the moment it begins to until the last of it is down, so a longer lean on the stage needs no
  // other sound; what lands is loudest in its first moment, which is the blow's own. A boss's is as tall as a door; the King's is
  // as tall as a house, comes down in three, and goes on settling when the other would be still.
  "shell.leans": fx(760, -6, 1, (t) => {
    t.creak(0, 0.6, { slips: [22, 74], body: hollow(150, 0.07), peak: 0.8, rise: 0.25, fall: 0.3, loose: 0.22 });
    t.creak(0.06, 0.4, { slips: [58, 120], body: plate(360, 0.02), peak: 0.3, rise: 0.4, fall: 0.4, loose: 0.3 });
  }),
  "shell.part": fx(420, 1, 2, (t) => {
    t.thump(0, 58, 0.24, 1);
    t.strike(0, hollow(96, 0.15), 1, 0.0026);
    t.strike(0.003, plate(235, 0.07), 0.8, 0.0012);
    t.strike(0.005, plate(560, 0.06), 0.6, 0.0008);
    t.strike(0.09, plate(310, 0.05), 0.3, 0.0012);
  }),
  "shell.down": fx(860, 3, 1, (t) => {
    t.thump(0, 47, 0.36, 1.4);
    t.strike(0, hollow(76, 0.24), 1.2, 0.003);
    t.strike(0.003, plate(196, 0.09), 0.8, 0.0014);
    t.strike(0.006, plate(500, 0.08), 0.7, 0.0008);
    t.crack(0.006, { f: 420, bits: 8, spread: 0.14, peak: 0.6, give: 0.8 });
    for (let i = 0; i < 5; i++) t.strike(0.14 + 0.07 * i + t.between(0, 0.02), plate(t.between(230, 430), 0.05), 0.4 * (1 - i / 7), 0.0012);
    t.trunks(-15);
  }),
  "king.shell_leans": fx(1600, -4, 1, (t) => {
    t.creak(0, 1.2, { slips: [9, 34], body: hollow(56, 0.3), peak: 0.9, rise: 0.12, fall: 0.35, loose: 0.24 });
    t.creak(0.02, 0.9, { slips: [30, 74], body: hollow(168, 0.08), peak: 0.45, rise: 0.2, fall: 0.4, loose: 0.3 });
  }),
  "king.shell_part": fx(700, 2, 2, (t) => {
    t.thump(0, 43, 0.5, 1.4);
    t.strike(0, hollow(66, 0.3), 1.2, 0.004);
    t.strike(0.004, stone, 0.8, 0.003);
    t.strike(0.006, plate(134, 0.12), 0.8, 0.0018);
    t.crack(0.012, { f: 330, bits: 7, spread: 0.16, peak: 0.5, give: 0.9 });
    t.trunks(-13);
  }),
  "king.shell_down": fx(2300, 6, 1, (t) => {
    t.thump(0, 32, 0.9, 1.9);
    t.strike(0, hollow(46, 0.5), 1.4, 0.005);
    t.strike(0.004, ground(52), 0.9, 0.006);
    t.strike(0.008, plate(104, 0.18), 0.8, 0.002);
    t.crack(0.012, { f: 260, bits: 16, spread: 0.42, peak: 0.8, give: 1 });
    for (let i = 0; i < 11; i++) t.strike(0.24 + 1.25 * (i / 11) ** 1.25 + t.between(0, 0.03), plate(t.between(120, 330), 0.11), 0.5 * (1 - i / 14), 0.0016);
    t.trunks(-10);
  }),
  /** Bare feet, on stone, bent low. */
  "loy.runs": fx(900, -8, 2, (t) => { for (let i = 0; i < 8; i++) { const at = 0.098 * i; t.strike(at, [{ f: 190, t: 0.03, a: 1 }, { f: 460, t: 0.016, a: 0.6 }], 0.8 - 0.05 * i, 0.006); t.band(at, 0.035, { f: [1500, 900], q: 0.7, peak: 0.25, shape: (u) => 1 - u }); } }),
  /** He gets into it the way he has got into all of them. */
  "loy.gets_in": fx(1000, -2, 2, (t) => {
    t.band(0, 0.2, { f: [700, 420], q: 0.7, peak: 0.4, rough: 0.6 });
    for (const [at, f] of [[0.16, 210], [0.33, 260], [0.47, 320], [0.58, 390]] as const) t.strike(at, plate(f, 0.06), 0.9, 0.0014);
    t.strike(0.74, horn(520, 0.035), 0.9, 0.0006);
  }),
  /** The buckles of hers, undone from inside, in the right order. */
  "loy.undoes": fx(1500, -8, 1, (t) => {
    for (let i = 0; i < 5; i++) { t.creak(0.2 * i, 0.09, { slips: [80, 130], body: [{ f: 560, t: 0.015, a: 1 }], peak: 0.5 }); t.strike(0.2 * i + 0.1, [{ f: 1240, t: 0.02, a: 1 }, { f: 2050, t: 0.01, a: 0.6 }], 0.6, 0.0005); }
    t.strike(1.14, hollow(118, 0.16), 0.7, 0.006);
  }),
  /** He sits down on the floor and gets his breath. */
  "loy.sits": fx(1900, -11, 1, (t) => { t.strike(0, [{ f: 120, t: 0.06, a: 1 }], 0.8, 0.01); t.breath(0.2, 0.42, { into: true, peak: 0.6 }); t.breath(0.66, 0.5, { peak: 0.6 }); t.breath(1.24, 0.3, { into: true, peak: 0.4 }); }),
  /** He gets up, the two buckles, the gauntlet put down on the stone, and his feet, going: on the picture's own times (stage/company.ts `GOES`). */
  "loy.leaves": fx(5000, -8, 1, (t) => {
    for (const at of [0.98, 1.14]) { t.creak(at, 0.09, { slips: [80, 130], body: [{ f: 560, t: 0.015, a: 1 }], peak: 0.5 }); t.strike(at + 0.1, [{ f: 1240, t: 0.02, a: 1 }, { f: 2050, t: 0.01, a: 0.6 }], 0.5, 0.0005); }
    for (const [at, f] of [[1.45, 300], [1.51, 410]] as const) t.strike(at, plate(f, 0.07), 0.8, 0.0014);
    for (let i = 1; i < 8; i++) { const at = 2 + 0.37 * i, a = 1 - i / 9; t.strike(at, [{ f: 170, t: 0.03, a: 1 }, { f: 430, t: 0.016, a: 0.5 }], 0.6 * a, 0.006); t.band(at, 0.04, { f: [1300, 800], q: 0.7, peak: 0.18 * a, shape: (u) => 1 - u }); }
  }),
  /** There is not much of him. It is the quietest blow in the game. */
  "loy.hit": fx(700, -9, 1, (t) => { t.strike(0, [{ f: 132, t: 0.06, a: 1 }, { f: 290, t: 0.03, a: 0.5 }], 1, 0.007); t.breath(0.02, 0.4, { peak: 0.35 }); }),
} as const;
