// Cards, buttons, money, the road, and how a fight begins and ends. A card here is a slip of horn: it slides, it is laid
// down, it snaps when it is used up.

import { fx, ground, hollow, horn, plate, swell, timber } from "./matter.ts";
import type { Take } from "./matter.ts";

/** A thin slip of horn drawn over others. */
const slip = (t: Take, at: number, dur: number, from: number, to: number, peak: number): void => {
  t.band(at, dur, { f: [from, to], q: 1.1, peak: 0.5 * peak, shape: (u) => swell(u, 0.35, 0.4), rough: 0.6 });
  t.strike(at + dur * 0.86, horn(t.vary(2100, 0.06), 0.012), 0.32 * peak, 0.0003);
};
/** One foot in beech leaves. */
export const step = (t: Take, at: number, peak: number): void => {
  t.strike(at, ground(t.vary(86, 0.08)), 0.5 * peak, 0.006, 0.4);
  t.grains(at - 0.02 < 0 ? 0 : at - 0.02, 0.2, { rate: 1300, f: [1300, 4100], peak: 0.75 * peak, shape: (u) => swell(u, 0.18, 0.75) });
  t.grains(at + 0.12, 0.16, { rate: 420, f: [1700, 4600], peak: 0.45 * peak, shape: (u) => swell(u, 0.3, 0.6) });
};
/** Coins of the country: thick, dull, in a bag. */
const coin = (t: Take, at: number, peak: number): void => t.strike(at, [{ f: t.vary(1480, 0.12), t: 0.035, a: 1 }, { f: t.vary(2350, 0.12), t: 0.025, a: 0.7 }, { f: t.vary(3900, 0.1), t: 0.015, a: 0.3 }, { f: 320, t: 0.02, a: 0.5 }], peak, 0.0005);

export const THINGS = {
  "card.draw": fx(150, -11, 4, (t) => slip(t, 0, t.vary(0.085, 0.12), 2700, 1500, 1)),
  "card.lay": fx(170, -10, 4, (t) => {
    slip(t, 0, 0.05, 1500, 2300, 0.7);
    t.strike(0.05, [...timber(t.vary(330, 0.05), 0.04), ...horn(1700, 0.012).map((m) => ({ ...m, a: m.a * 0.35 }))], 0.9, 0.001);
  }),
  "card.drop": fx(140, -15, 4, (t) => slip(t, 0, 0.09, 1500, 900, 1)),
  /** Used up: it is snapped across. */
  "card.gone": fx(300, -9, 3, (t) => {
    t.crack(0, { f: t.vary(1900, 0.08), bits: 5, spread: 0.07, peak: 0.9, give: 0.2 });
    t.grains(0.05, 0.2, { rate: 420, f: [2200, 5200], peak: 0.3, shape: (u) => (1 - u) ** 2 });
  }),
  "card.shuffle": fx(560, -12, 2, (t) => {
    for (let i = 0; i < 17; i++) t.strike(0.43 * (i / 17) ** 0.86, horn(t.between(1500, 2500), 0.011), 0.5 * t.between(0.5, 1) * swell((i + 1) / 19, 0.3, 0.2), 0.0004);
    t.band(0, 0.44, { f: [1700, 2600], q: 0.9, peak: 0.16, rough: 0.8 });
    t.strike(0.49, timber(300, 0.04), 0.7, 0.0014);
  }),
  "card.gain": fx(340, -9, 2, (t) => {
    slip(t, 0, 0.13, 1100, 2100, 0.9);
    t.strike(0.15, timber(270, 0.06), 0.9, 0.0014);
    t.strike(0.153, horn(1350, 0.02), 0.35, 0.0006);
  }),
  /** Grit, or worse. */
  "card.bad": fx(420, -9, 2, (t) => {
    t.grains(0, 0.3, { rate: 520, f: [900, 2600], peak: 0.8, size: 0.0009 });
    t.creak(0.04, 0.24, { slips: [58, 33], body: horn(610, 0.02), peak: 0.5 });
  }),
  /** A card made better: a file over its edge, twice, and a thumb to try it. */
  "card.better": fx(560, -9, 2, (t) => {
    t.creak(0, 0.15, { slips: [330, 520], body: horn(1750, 0.01), peak: 0.8, rise: 0.4, fall: 0.2 });
    t.creak(0.2, 0.17, { slips: [340, 600], body: horn(1900, 0.01), peak: 1, rise: 0.4, fall: 0.2 });
    t.strike(0.44, horn(1250, 0.03), 0.7, 0.0004);
  }),
  /** A Power: it goes on, and it stays on. */
  "power": fx(520, -5, 2, (t) => {
    t.strike(0, plate(380, 0.06), 0.8, 0.0014);
    t.creak(0.05, 0.16, { slips: [210, 90], body: plate(560, 0.018), peak: 0.5 });
    t.strike(0.23, [{ f: 152, t: 0.13, a: 1 }, ...plate(330, 0.06)], 1, 0.0018);
    t.strike(0.25, horn(1300, 0.02), 0.35, 0.0003);
    t.trunks(-18);
  }),

  "relic": fx(620, -8, 2, (t) => {
    t.band(0, 0.16, { f: [500, 900], q: 0.8, peak: 0.25, rough: 0.8 });
    t.strike(0.17, timber(210, 0.12), 1, 0.0016);
    t.strike(0.175, horn(840, 0.04), 0.5, 0.0008);
    t.strike(0.3, timber(236, 0.08), 0.35, 0.0016);
  }),
  "gold.in": fx(380, -11, 3, (t) => { for (let i = 0; i < 6; i++) coin(t, 0.045 * i + t.between(0, 0.02), 0.9 - 0.09 * i); t.thump(0.02, 130, 0.08, 0.2); }),
  "gold.out": fx(300, -12, 2, (t) => { for (let i = 0; i < 3; i++) coin(t, 0.075 * i, 0.8); t.strike(0.2, timber(280, 0.05), 0.5, 0.0014); }),

  // ---- turns, pages, the road ----
  /** Her knuckle on her own breastplate: go on, then. */
  "turn.over": fx(260, -9, 2, (t) => {
    t.strike(0, [{ f: 164, t: 0.09, a: 1 }, ...plate(470, 0.035)], 1, 0.0014);
    t.strike(0.105, [{ f: 157, t: 0.08, a: 1 }, ...plate(450, 0.03)], 0.55, 0.0016);
  }),
  "page": fx(170, -13, 3, (t) => {
    t.strike(0, timber(t.vary(410, 0.05), 0.035), 0.9, 0.0008);
    slip(t, 0.015, 0.09, 1300, 2000, 0.6);
  }, "ui"),
  "road": fx(1250, -9, 3, (t) => { step(t, 0.03, 0.8); step(t, 0.45, 1); step(t, 0.87, 0.7); }),
  /** Something in the leaves stops moving, and then it does not. */
  "fight.begins": fx(900, -4, 2, (t) => {
    t.grains(0, 0.24, { rate: 700, f: [1400, 3900], peak: 0.5, shape: (u) => swell(u, 0.5, 0.1) });
    t.strike(0.42, hollow(104, 0.18), 1, 0.0024);
    t.strike(0.424, ground(80), 0.6, 0.004);
    t.strike(0.62, hollow(116, 0.14), 0.4, 0.0022);
    t.trunks(-15);
  }),
  "fight.hard": fx(1400, 0, 1, (t) => {
    t.creak(0, 0.55, { slips: [24, 68], body: hollow(130, 0.07), peak: 0.7, rise: 0.8, fall: 0.1 });
    t.strike(0.6, hollow(78, 0.3), 1.2, 0.003);
    t.thump(0.6, 52, 0.4, 0.9);
    t.strike(0.82, hollow(88, 0.24), 0.7, 0.003);
    t.strike(1.0, hollow(82, 0.24), 0.4, 0.003);
    t.trunks(-13);
  }),
  /** It is dead, and it is worth money: she raps along it to hear where it will split. */
  "fight.won": fx(1500, -6, 2, (t) => {
    [[0.05, 236], [0.24, 214], [0.43, 226], [0.62, 168]].forEach(([at, f], i) => t.strike(at!, hollow(f!, 0.09), 0.6 + 0.08 * i, 0.0012));
    t.crack(0.98, { f: 560, bits: 9, spread: 0.16, peak: 1, give: 0.8 });
    t.creak(1.04, 0.26, { slips: [120, 40], body: plate(420, 0.025), peak: 0.4, rise: 0.1, fall: 0.6 });
    t.trunks(-17);
  }),
  /** She sits down in the leaves and does not get up. */
  "run.lost": fx(3000, -4, 1, (t) => {
    t.creak(0, 0.5, { slips: [70, 26], body: hollow(150, 0.06), peak: 0.5 });
    t.strike(0.52, hollow(84, 0.26), 1, 0.004);
    t.strike(0.524, ground(68), 0.9, 0.006);
    t.grains(0.52, 0.6, { rate: 1300, f: [1300, 3900], peak: 0.5, shape: (u) => (1 - u) ** 2 });
    t.breath(1.1, 0.5, { peak: 0.3 });
    t.breath(1.75, 0.35, { into: true, peak: 0.16 });
    t.breath(2.15, 0.75, { peak: 0.24 });
    t.trunks(-15);
  }),
  "run.won": fx(3000, -2, 1, (t) => {
    [0, 0.42, 0.84].forEach((at, i) => t.strike(at, hollow(92 - 6 * i, 0.3), 0.8 + 0.15 * i, 0.003));
    t.crack(1.3, { f: 430, bits: 20, spread: 0.5, peak: 1, give: 1 });
    t.breath(2.05, 0.8, { peak: 0.3 });
    t.trunks(-14);
  }),
} as const;
