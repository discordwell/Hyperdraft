// What each beast is heard to do. None of them has a voice as we have: a dor drones and creaks, a sexton rubs a file on
// its wing-cases, a snail-hunter squeaks the same way, an ant's jaws are a trap, a snail is a rasp and a wet foot. After
// the sounds, the table of who has which (`FOES`): what it is when struck, what each of its moves sounds like.

import { fx, ground, hollow, horn, plate, swell, timber } from "./matter.ts";
import type { Take } from "./matter.ts";

/** Dry legs over leaves. */
const legs = (t: Take, at: number, dur: number, rate: number, peak: number): void => t.grains(at, dur, { rate, f: [1500, 4300], size: 0.0006, peak, shape: (u) => swell(u, 0.2, 0.3) });
/** Bodies as light as pods knocking together. */
const husk = (t: Take, at: number, peak: number): void => t.strike(at, hollow(t.between(420, 900), 0.045), peak, 0.0006, 0.4);

export const VOICES = {
  // ---- the Watchman: a dor, which flies at dusk and hits what is there ----
  "dor.voice": fx(900, -8, 2, (t) => {
    t.wings(0, 0.62, { f: [84, 66], mouth: 380, peak: 0.8, air: 0.25, shape: (u) => swell(u, 0.3, 0.25) });
    t.strike(0.63, hollow(132, 0.12), 0.8, 0.003);
    t.grains(0.63, 0.2, { rate: 900, f: [1400, 3900], peak: 0.4, shape: (u) => (1 - u) ** 2 });
    t.file(0.7, [[0, 0.07], [0.1, 0.05]], { teeth: [130, 190], body: horn(820, 0.016), peak: 0.35 });
  }),
  /** Two lids of horn go up, and what was folded under them comes out. */
  "dor.opens": fx(1250, -6, 2, (t) => {
    t.creak(0, 0.2, { slips: [52, 140], body: plate(430, 0.03), peak: 0.7, rise: 0.5, fall: 0.15 });
    t.strike(0.21, hollow(205, 0.08), 0.9, 0.001);
    t.strike(0.3, hollow(222, 0.08), 0.7, 0.001);
    t.band(0.32, 0.26, { f: [1500, 2800], q: 0.8, peak: 0.24, rough: 0.9, shape: (u) => swell(u, 0.3, 0.4) });
    t.wings(0.46, 0.76, { f: [34, 92], mouth: 400, peak: 0.85, air: 0.4, shape: (u) => swell(u, 0.7, 0.12) });
  }),
  "dor.comes": fx(520, -7, 2, (t) => t.wings(0, 0.5, { f: [80, 104], mouth: 470, peak: 1, air: 0.45, shape: (u) => u ** 1.6 * swell(u, 0.2, 0.06) })),
  /** On its back in the road. */
  "dor.lies": fx(1000, -8, 2, (t) => {
    t.strike(0, hollow(112, 0.18), 1, 0.003);
    t.strike(0.2, hollow(118, 0.14), 0.45, 0.003);
    let at = 0.22;
    for (let i = 0; i < 14; i++) t.strike((at += t.between(0.025, 0.07)), horn(t.between(850, 1400), 0.016), t.between(0.1, 0.28), 0.0006);
    t.file(0.72, [[0, 0.09], [0.13, 0.07]], { teeth: [150, 210], body: horn(760, 0.016), peak: 0.4 });
  }),

  // ---- the Trap-jaw ----
  /** Drawn open against a catch, tooth by tooth. */
  "jaw.cock": fx(620, -9, 3, (t) => {
    let at = 0;
    for (let i = 0; i < 12; i++) t.strike((at += 0.052 - 0.0026 * i), horn(1050 + 55 * i, 0.016), 0.35 + 0.035 * i, 0.0004);
    t.creak(0.02, at, { slips: [70, 160], body: horn(620, 0.02), peak: 0.3, rise: 0.6, fall: 0.1 });
    t.strike(at + 0.07, horn(760, 0.03), 0.9, 0.0003);
    t.strike(at + 0.078, horn(1240, 0.02), 0.6, 0.0003);
  }),
  /** There is no wind-up in it at all: open, then shut. */
  "jaw.shut": fx(260, 0, 3, (t) => {
    t.strike(0, [{ f: 640, t: 0.04, a: 1 }, { f: 1730, t: 0.02, a: 0.9 }, { f: 3300, t: 0.01, a: 0.6 }, { f: 215, t: 0.05, a: 0.7 }], 1, 0.00018, 0.3);
    t.crack(0.0008, { f: 1900, bits: 2, spread: 0.02, peak: 0.6, give: 0.2 });
    t.thump(0.001, 116, 0.09, 0.6);
    t.trunks(-14);
  }),

  // ---- the Corpse-carrier ----
  "husks": fx(780, -9, 3, (t) => {
    let at = 0;
    for (let i = 0; i < 13; i++) husk(t, (at += t.between(0.02, 0.075)), t.between(0.25, 0.9) * swell((i + 1) / 15, 0.3, 0.3));
    legs(t, 0, 0.7, 260, 0.35);
  }),
  /** One body comes off, and lies where it falls. */
  "husk.off": fx(420, -5, 3, (t) => {
    t.crack(0, { f: 1150, bits: 4, spread: 0.05, peak: 0.6, give: 0.3 });
    husk(t, 0.012, 0.8);
    t.strike(0.19, hollow(380, 0.06), 0.55, 0.001);
    t.strike(0.27, hollow(430, 0.05), 0.25, 0.001);
    legs(t, 0.18, 0.18, 500, 0.3);
  }),

  // ---- the Bombardier ----
  /** Two liquids in a belly, let into one another. */
  "belly": fx(800, -10, 2, (t) => {
    for (let i = 0; i < 15; i++) t.bubble(0.74 * (i / 15) ** 0.7 + t.between(0, 0.03), t.between(170, 420) * (1 + 0.4 * (i / 15)), 0.4 + 0.5 * (i / 15), t.between(1.2, 1.7));
    t.band(0, 0.72, { f: [240, 520], q: 2, peak: 0.5, rough: 0.9, shape: (u) => swell(u, 0.6, 0.15) });
    t.strike(0.72, hollow(260, 0.04), 0.5, 0.001);
  }),

  // ---- the Sextons, who talk to one another ----
  "sexton.voice": fx(620, -9, 3, (t) => t.file(0, [[0, 0.075], [0.11, 0.07], [0.22, 0.075], [0.37, 0.15]], { teeth: [330, 560], body: [{ f: 1650, t: 0.007, a: 1 }, { f: 2900, t: 0.005, a: 0.8 }, { f: 760, t: 0.012, a: 0.6 }], peak: 1 })),
  "digs": fx(980, -8, 3, (t) => {
    for (let i = 0; i < 3; i++) {
      const at = 0.31 * i;
      t.band(at, 0.2, { f: [520, 1250], q: 0.8, peak: 0.55, rough: 0.8, shape: (u) => swell(u, 0.25, 0.35) });
      t.grains(at + 0.03, 0.26, { rate: 700, f: [900, 3000], size: 0.0008, peak: 0.55, shape: (u) => swell(u, 0.3, 0.6) });
      t.strike(at + 0.17, ground(t.vary(104, 0.08)), 0.7, 0.004);
    }
  }),
  "grub": fx(420, -11, 3, (t) => {
    t.wet(0, 0.34, { f: [420, 760], peak: 0.8, bubbles: 7 });
    t.strike(0.3, horn(1600, 0.014), 0.3, 0.0004);
  }),

  // ---- flies and ants ----
  "ked.voice": fx(420, -13, 3, (t) => {
    t.wings(0, 0.32, { f: [196, 168], mouth: 1150, peak: 0.8, air: 0.5, shape: (u) => swell(u, 0.35, 0.15) });
    t.strike(0.33, horn(2100, 0.01), 0.6, 0.0003);
    t.strike(0.35, horn(1900, 0.01), 0.4, 0.0003);
  }),
  /** Under the edge of a plate, where it means to stay. */
  "ked.drinks": fx(320, -10, 3, (t) => {
    t.wet(0, 0.22, { f: [620, 1350], peak: 0.7, bubbles: 2, shape: (u) => swell(u, 0.7, 0.12) });
    t.bubble(0.225, 900, 0.5, 1.5);
  }),
  "pismire.voice": fx(560, -12, 3, (t) => {
    legs(t, 0, 0.5, 620, 0.8);
    t.file(0.1, [[0, 0.05], [0.09, 0.05], [0.19, 0.06]], { teeth: [480, 700], body: horn(2300, 0.005), peak: 0.3 });
  }),

  // ---- the Snail-hunter, which squeaks if you hold it and squeaks before it bites ----
  "squeak": fx(520, -8, 3, (t) => {
    const cry = (at: number, dur: number, from: number, to: number, peak: number): void => t.creak(at, dur, { slips: [from, to], body: [{ f: 1420, t: 0.012, a: 1 }, { f: 2740, t: 0.008, a: 0.7 }, { f: 3900, t: 0.005, a: 0.3 }], peak, rise: 0.2, fall: 0.3, loose: 0.035 });
    cry(0, 0.13, 820, 1240, 0.8);
    cry(0.18, 0.24, 780, 1390, 1);
  }),
  /** A long thin face let into a shell from the mouth of it. */
  "reaches": fx(520, -3, 2, (t) => {
    t.creak(0, 0.06, { slips: [260, 420], body: horn(900, 0.012), peak: 0.5 });
    t.strike(0.0, hollow(290, 0.06), 0.8, 0.0008);
    t.wet(0.05, 0.3, { f: [1150, 340], peak: 0.8, bubbles: 7 });
    t.crack(0.1, { f: 1500, bits: 4, spread: 0.12, peak: 0.5, give: 0.5 });
    t.thump(0.012, 92, 0.14, 0.6);
  }),

  // ---- the Hedge Squire: a man out of a place, and a pole ----
  "squire.voice": fx(760, -9, 2, (t) => {
    t.breath(0, 0.16, { into: true, peak: 0.5 });
    t.strike(0.26, timber(236, 0.09), 0.9, 0.0016);
    t.strike(0.264, ground(100), 0.5, 0.004);
    t.breath(0.36, 0.3, { peak: 0.4, voice: 0.05 });
  }),
  "pole": fx(300, -3, 3, (t) => {
    t.strike(0, timber(t.vary(262, 0.05), 0.08), 1, 0.0012);
    t.strike(0.001, plate(560, 0.04), 0.7, 0.0008);
    t.thump(0, 96, 0.1, 0.4);
  }),
  /** Into hers, quickly, as he used to do it for other people. */
  "squire.dresses": fx(900, -4, 1, (t) => {
    t.creak(0, 0.16, { slips: [90, 160], body: hollow(190, 0.04), peak: 0.6 });
    for (const [at, f] of [[0.18, 380], [0.34, 430], [0.47, 410], [0.6, 350]] as const) (t.strike(at, horn(f * 3.4, 0.02), 0.5, 0.0002), t.strike(at + 0.045, plate(f, 0.045), 0.9, 0.0016));
    t.breath(0.66, 0.2, { peak: 0.3, voice: 0.06 });
  }),

  // ---- the Ant-lion ----
  "sand.runs": fx(1300, -9, 2, (t) => {
    t.grains(0, 1.2, { rate: 5200, f: [2300, 6200], q: 0.8, size: 0.00025, peak: 0.7, rare: 3, shape: (u) => swell(u, 0.18, 0.7) });
    t.band(0, 1.1, { f: [900, 420], q: 0.6, peak: 0.12, rough: 0.6, shape: (u) => swell(u, 0.2, 0.6) });
  }),
  /** It gives under her feet, and she goes a step down with it, in 260 ms. */
  "sand.slips": fx(460, -6, 3, (t) => {
    t.band(0, 0.28, { f: [1100, 560], q: 0.6, peak: 0.4, rough: 0.7, shape: (u) => swell(u, 0.2, 0.4) });
    t.grains(0, 0.4, { rate: 5600, f: [2100, 5600], q: 0.8, size: 0.0003, peak: 0.8, rare: 2.6, shape: (u) => swell(u, 0.2, 0.7) });
    t.strike(0.25, ground(t.vary(98, 0.06)), 0.7, 0.006, 0.4);
    t.strike(0.27, plate(t.vary(640, 0.06), 0.026), 0.25, 0.001, 0.4);
  }),
  /** A shovelful, at her. */
  "sand.flung": fx(560, -3, 3, (t) => {
    t.strike(0, plate(470, 0.035), 0.6, 0.003);
    t.grains(0, 0.42, { rate: 7000, f: [1700, 5200], q: 0.8, size: 0.0003, peak: 1, rare: 2.4, shape: (u) => Math.min(1, u * 30) * (1 - u) ** 2.2 });
    t.thump(0, 88, 0.13, 0.55);
  }),
  "antlion.jaws": fx(900, 3, 1, (t) => {
    t.strike(0, horn(230, 0.09), 1.2, 0.0006);
    t.strike(0.006, horn(265, 0.08), 1, 0.0006);
    t.crack(0.01, { f: 380, bits: 14, spread: 0.24, peak: 1, give: 1 });
    t.thump(0, 52, 0.42, 1.2);
    t.creak(0.1, 0.4, { slips: [110, 30], body: plate(400, 0.025), peak: 0.7, rise: 0.1, fall: 0.6 });
    t.grains(0.05, 0.8, { rate: 3200, f: [2100, 5600], size: 0.0003, peak: 0.3, shape: (u) => (1 - u) ** 1.6 });
    t.trunks(-15);
  }),

  // ---- the Slater ----
  /** Seven plates that close one on the next. */
  "slater.voice": fx(620, -8, 2, (t) => {
    for (let i = 0; i < 7; i++) t.strike(0.055 * i, hollow(165 + 14 * i, 0.06), 0.85 - 0.07 * i, 0.0012);
    legs(t, 0.1, 0.45, 380, 0.3);
  }),
  "slater.grows": fx(980, -8, 1, (t) => {
    t.creak(0, 0.7, { slips: [28, 58], body: hollow(150, 0.06), peak: 0.7, rise: 0.3, fall: 0.3 });
    for (const at of [0.22, 0.44, 0.7]) t.strike(at, plate(t.between(280, 340), 0.06), 0.8, 0.0016);
  }),
  /** It does not strike. It goes on walking. */
  "slater.leans": fx(720, -1, 2, (t) => {
    t.strike(0, hollow(98, 0.18), 1, 0.004);
    t.thump(0, 66, 0.3, 0.9);
    t.creak(0.04, 0.5, { slips: [40, 24], body: plate(360, 0.03), peak: 0.9, rise: 0.15, fall: 0.5 });
    t.crack(0.2, { f: 700, bits: 6, spread: 0.24, peak: 0.35, give: 0.4 });
  }),

  // ---- Annis Thrupp, who does this for a living ----
  "annis.voice": fx(720, -8, 2, (t) => {
    t.throat(0, 0.13, { f: [172, 148], mouth: 520, peak: 0.7 });
    t.breath(0.02, 0.24, { peak: 0.3 });
    t.creak(0.3, 0.2, { slips: [34, 80], body: horn(330, 0.04), peak: 0.7 });
    t.strike(0.52, horn(480, 0.035), 0.6, 0.0008);
  }),
  "mallet": fx(520, 0, 2, (t) => {
    t.strike(0, timber(148, 0.12), 1.1, 0.002);
    t.strike(0.001, plate(330, 0.06), 0.9, 0.0012);
    t.thump(0, 68, 0.24, 1);
    t.crack(0.004, { f: 640, bits: 7, spread: 0.12, peak: 0.5, give: 0.6 });
    t.trunks(-17);
  }),
  /** A plate of hers, levered off. */
  "prised": fx(520, -4, 2, (t) => {
    t.creak(0, 0.2, { slips: [46, 190], body: plate(520, 0.03), peak: 0.9, rise: 0.7, fall: 0.06 });
    t.crack(0.2, { f: 820, bits: 6, spread: 0.07, peak: 1, give: 0.6 });
    t.strike(0.36, plate(460, 0.05), 0.4, 0.001);
  }),

  // ---- the Stag ----
  "stag.voice": fx(1200, -4, 2, (t) => {
    t.creak(0, 0.75, { slips: [46, 21], body: [...timber(146, 0.09), ...hollow(92, 0.12)], peak: 0.8, rise: 0.25, fall: 0.35 });
    t.strike(0.78, hollow(76, 0.24), 1, 0.004);
    t.strike(0.784, ground(62), 0.8, 0.006);
    t.trunks(-14);
  }),
  /** Horn along the underside of her plate, and then her weight on it. */
  "stag.under": fx(1500, -4, 1, (t) => {
    t.creak(0, 0.55, { slips: [180, 90], body: horn(420, 0.03), peak: 0.6, rise: 0.2, fall: 0.3 });
    t.creak(0.5, 0.85, { slips: [19, 48], body: [...hollow(98, 0.1), ...timber(190, 0.06)], peak: 1, rise: 0.7, fall: 0.08 });
    legs(t, 0.3, 0.9, 300, 0.3);
    t.strike(1.34, horn(300, 0.05), 0.6, 0.001);
  }),
  /** Up. There is a moment of nothing (this is the letting go), and the ground is its own sound. */
  "stag.throws": fx(560, -4, 1, (t) => {
    t.strike(0, horn(190, 0.09), 1, 0.0012);
    t.creak(0.01, 0.12, { slips: [240, 60], body: timber(260, 0.05), peak: 0.8, rise: 0.05, fall: 0.8 });
    t.thump(0, 62, 0.2, 0.8);
  }),
  /** What hurts her is what she has on. */
  "she.falls": fx(980, 1, 2, (t) => {
    t.thump(0, 54, 0.4, 1.2);
    t.strike(0, hollow(84, 0.2), 1, 0.004);
    t.strike(0.002, ground(66), 0.8, 0.006);
    t.crack(0.005, { f: 470, bits: 11, spread: 0.2, peak: 0.6, give: 0.8 });
    for (let i = 0; i < 7; i++) t.strike(0.05 + 0.5 * (i / 7) ** 1.2, plate(t.between(300, 700), 0.05), 0.5 * (1 - i / 8), 0.0009);
    t.breath(0.2, 0.3, { peak: 0.3, voice: 0.1 });
    t.trunks(-15);
  }),

  // ---- the Wallfish ----
  "snail.voice": fx(1300, -8, 2, (t) => {
    t.wet(0, 1.05, { f: [230, 420], peak: 0.9, bubbles: 14, shape: (u) => swell(u, 0.3, 0.3) });
    t.band(0, 1, { f: [170, 120], type: "low", peak: 0.3, rough: 0.9 });
    t.strike(0.9, [{ f: 118, t: 0.12, a: 1 }, { f: 260, t: 0.06, a: 0.7 }, { f: 520, t: 0.04, a: 0.4 }], 0.6, 0.004);
  }),
  /** A tongue with fourteen thousand teeth, on her plate. */
  "snail.rasps": fx(900, -2, 2, (t) => {
    for (let i = 0; i < 4; i++) {
      const at = 0.19 * i;
      t.creak(at, 0.15, { slips: [170, 300], body: plate(780, 0.014), peak: 1 - 0.12 * i, rise: 0.15, fall: 0.35, loose: 0.22 });
      t.band(at, 0.15, { f: [1500, 2700], q: 0.8, peak: 0.36, rough: 0.7, shape: (u) => swell(u, 0.15, 0.4) });
      t.wet(at + 0.02, 0.15, { f: [420, 260], peak: 0.35, bubbles: 1 });
    }
    t.thump(0, 74, 0.2, 0.5);
  }),
  "snail.draws": fx(900, -8, 1, (t) => {
    t.wet(0, 0.6, { f: [700, 240], peak: 0.8, bubbles: 6, shape: (u) => swell(u, 0.6, 0.2) });
    t.creak(0.2, 0.5, { slips: [60, 170], body: [{ f: 520, t: 0.02, a: 1 }, { f: 1240, t: 0.012, a: 0.7 }], peak: 0.5, rise: 0.8, fall: 0.06 });
  }),
  "snail.dart": fx(520, 1, 1, (t) => {
    t.strike(0, [{ f: 480, t: 0.05, a: 1 }, { f: 1290, t: 0.03, a: 0.8 }, { f: 2500, t: 0.015, a: 0.5 }], 1, 0.0003, 0.4);
    t.crack(0.001, { f: 720, bits: 8, spread: 0.1, peak: 0.9, give: 0.8 });
    t.thump(0, 74, 0.2, 0.9);
    t.wet(0.03, 0.2, { f: [900, 380], peak: 0.5, bubbles: 4 });
  }),
  /** The lid goes over the mouth of it, chalk on chalk. */
  "snail.shuts": fx(1300, -3, 1, (t) => {
    t.wet(0, 0.4, { f: [520, 200], peak: 0.6, bubbles: 8 });
    t.creak(0.35, 0.45, { slips: [52, 26], body: [{ f: 310, t: 0.03, a: 1 }, { f: 690, t: 0.02, a: 0.7 }], peak: 0.9, rise: 0.2, fall: 0.2 });
    t.band(0.35, 0.45, { f: [1100, 800], q: 0.7, peak: 0.22, rough: 0.9 });
    t.strike(0.82, [{ f: 84, t: 0.24, a: 1.2 }, { f: 190, t: 0.12, a: 0.8 }, { f: 430, t: 0.06, a: 0.6 }, { f: 900, t: 0.03, a: 0.3 }], 1.2, 0.0018);
    t.trunks(-14);
  }),

  // ---- the Hornet ----
  "hornet.voice": fx(1250, -6, 2, (t) => {
    t.wings(0, 1.15, { f: [102, 96], mouth: 560, peak: 1, air: 0.35, shape: (u) => swell(u, 0.35, 0.4), bend: (u) => 1 + 0.05 * Math.sin(11 * u) });
    t.strike(0.5, horn(980, 0.02), 0.3, 0.0004);
    t.strike(0.56, horn(1080, 0.02), 0.25, 0.0004);
  }),
  /** Round behind her: it goes by twice, falling in pitch as it does. */
  "hornet.circles": fx(1900, -7, 1, (t) => {
    const by = (u: number, at: number): number => Math.exp(-(((u - at) / 0.13) ** 2));
    t.wings(0, 1.8, { f: [104, 104], mouth: 600, peak: 1, air: 0.4, shape: (u) => swell(u, 0.1, 0.1) * (0.16 + by(u, 0.3) + 0.85 * by(u, 0.76)), bend: (u) => 1 - 0.07 * Math.tanh((u - 0.3) * 14) * by(u, 0.36) - 0.07 * Math.tanh((u - 0.76) * 14) * by(u, 0.8) });
  }),
  "hornet.stings": fx(480, -1, 2, (t) => {
    t.wings(0, 0.34, { f: [128, 92], mouth: 700, peak: 0.55, air: 0.4, shape: (u) => swell(u, 0.05, 0.8) });
    t.crack(0, { f: 1300, bits: 3, spread: 0.03, peak: 1, give: 0.8 });
    t.thump(0, 90, 0.15, 0.8);
    t.wet(0.02, 0.12, { f: [1000, 460], peak: 0.4, bubbles: 2 });
  }),
} as const;
export type VoiceName = keyof typeof VOICES;
