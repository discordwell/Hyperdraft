// Her blows and theirs. A blow is two sounds: what struck, and what it struck. What struck comes from what the card
// does (cues.ts `toolOf`), so a card written tomorrow is heard rightly; what it struck comes from the beast.

import { fx, ground, hollow, horn, plate, swell, timber } from "./matter.ts";

export const BLOWS = {
  // ---- what struck ----
  /** The small claw: two edges of horn past each other. */
  "blow.cut": fx(200, -3, 4, (t) => {
    t.strike(0, horn(t.vary(1050, 0.06), 0.03), 0.9, 0.0004, 0.4);
    t.creak(0.002, 0.035, { slips: [900, 420], body: horn(1900, 0.008), peak: 0.35, rise: 0.05, fall: 0.8 });
    t.strike(0.001, plate(420, 0.045), 0.7, 0.0012);
    t.thump(0, 122, 0.08, 0.3);
  }),
  /** The great claw shuts, and goes on shutting after it has met something. */
  "blow.crusher": fx(620, 1, 3, (t) => {
    t.strike(0, [{ f: 94, t: 0.16, a: 1.2 }, ...horn(t.vary(310, 0.05), 0.05)], 1, 0.0018, 0.3);
    t.thump(0, 70, 0.2, 0.9);
    t.crack(0.012, { f: 520, bits: 10, spread: 0.12, peak: 0.8, give: 0.8 });
    t.creak(0.05, 0.22, { slips: [150, 46], body: plate(480, 0.02), peak: 0.7, rise: 0.12, fall: 0.6 });
    t.crack(0.17, { f: 700, bits: 8, spread: 0.12, peak: 0.45, give: 0.5 });
    t.trunks(-17);
  }),
  /** The same claw as it opens, before the blow. */
  "crusher.opens": fx(320, -11, 2, (t) => {
    t.creak(0, 0.24, { slips: [30, 84], body: horn(270, 0.045), peak: 1, rise: 0.4, fall: 0.25 });
    t.strike(0.25, horn(420, 0.03), 0.4, 0.001);
  }),
  /** One of many small ones. */
  "blow.nip": fx(120, -6, 4, (t) => {
    t.strike(0, horn(t.vary(1500, 0.08), 0.02), 0.9, 0.0003, 0.5);
    t.strike(0.0015, plate(660, 0.025), 0.6, 0.0008);
  }),
  /** A point let in at the joint: nothing to hear but the skin of it, and the way it goes on. */
  "blow.joint": fx(280, -4, 3, (t) => {
    t.crack(0, { f: 2300, bits: 1, spread: 0.01, peak: 0.6, give: 0.3 });
    t.creak(0.006, 0.09, { slips: [240, 520], body: horn(1150, 0.012), peak: 0.5, rise: 0.1, fall: 0.5 });
    t.wet(0.02, 0.13, { f: [1300, 480], peak: 0.7, bubbles: 3 });
    t.thump(0.004, 112, 0.09, 0.45);
  }),
  /** Shoulder, knee or the flat of it. */
  "blow.body": fx(320, -1, 3, (t) => {
    t.thump(0, 84, 0.18, 1);
    t.strike(0, [{ f: 142, t: 0.1, a: 1 }, ...plate(360, 0.04)], 0.8, 0.0026, 0.2);
    t.trunks(-20);
  }),
  /** A whole arm of hers arrives, with nobody on the end of it. */
  "blow.arm": fx(480, -2, 3, (t) => {
    t.strike(0, hollow(t.vary(232, 0.06), 0.09), 1, 0.001, 0.4);
    t.crack(0.002, { f: 900, bits: 4, spread: 0.05, peak: 0.5, give: 0.4 });
    t.strike(0.15, hollow(270, 0.06), 0.35, 0.0012);
    t.strike(0.23, hollow(300, 0.05), 0.2, 0.0012);
    t.grains(0.15, 0.2, { rate: 500, f: [1500, 3800], peak: 0.22, shape: (u) => (1 - u) ** 2 });
  }),
  /** Splinters of plate through all of them. */
  "blow.shards": fx(380, -3, 3, (t) => {
    t.crack(0, { f: 980, bits: 6, spread: 0.05, peak: 0.8, give: 0.4 });
    for (let i = 0; i < 15; i++) t.strike(0.012 + 0.2 * (i / 15) ** 1.4, plate(t.between(1200, 3000), 0.014), 0.55 * (1 - i / 19) * t.between(0.4, 1), 0.0003, 0.5);
  }),
  /** What a Power, a relic or a mark does with nobody striking. */
  "blow.stray": fx(170, -8, 3, (t) => {
    t.strike(0, plate(t.vary(820, 0.08), 0.03), 0.9, 0.0008);
    t.crack(0.003, { f: 1700, bits: 2, spread: 0.03, peak: 0.35, give: 0.2 });
  }),

  // ---- what it struck ----
  /** A beetle's back. */
  "on.dome": fx(300, -4, 3, (t) => {
    t.strike(0, hollow(t.vary(168, 0.05), 0.11), 1, 0.0014, 0.3);
    t.crack(0.003, { f: 1450, bits: 5, spread: 0.05, peak: 0.6, give: 0.3 });
  }),
  /** Something with no more to it than a dry pod. */
  "on.thin": fx(220, -5, 4, (t) => {
    t.crack(0, { f: t.vary(1500, 0.1), bits: 7, spread: 0.08, peak: 1, give: 0.45 });
    t.thump(0, 128, 0.07, 0.3);
  }),
  /** A foot, a grub, a person with no plate. */
  "on.flesh": fx(260, -4, 3, (t) => {
    t.thump(0, 96, 0.13, 0.9);
    t.band(0, 0.055, { f: [820, 360], q: 0.9, peak: 0.7, shape: (u) => swell(u, 0.03, 0.9) });
    t.wet(0.006, 0.12, { f: [640, 300], peak: 0.5, bubbles: 4 });
  }),
  /** A coat or an apron with somebody in it: the cloth slaps, and he gives. */
  "on.cloth": fx(260, -4, 3, (t) => {
    t.band(0, 0.045, { f: [1500, 620], q: 0.7, peak: 1, shape: (u) => (1 - u) ** 1.5, rough: 0.4 });
    t.thump(0, 104, 0.12, 0.8);
    t.strike(0.002, timber(210, 0.035), 0.4, 0.003);
  }),
  /** A bag of dinner: it takes the blow in, and gives it back once. */
  "on.jelly": fx(320, -5, 3, (t) => {
    t.thump(0, 128, 0.1, 0.7);
    t.wet(0, 0.16, { f: [980, 260], peak: 0.8, bubbles: 6, shape: (u) => (1 - u) ** 1.3 });
    t.bubble(0.1, t.vary(210, 0.1), 0.5, 1.5);
  }),
  /** Plate that was made and not grown. It does not ring: there is a man in it. */
  "on.brass": fx(300, -5, 3, (t) => {
    t.strike(0, [{ f: t.vary(410, 0.05), t: 0.09, a: 1 }, { f: 1130, t: 0.08, a: 0.7 }, { f: 2270, t: 0.06, a: 0.5 }, { f: 3960, t: 0.04, a: 0.3 }], 1, 0.0008, 0.3);
    t.thump(0, 98, 0.1, 0.4);
  }),
  /** Plates that lap: they close up, one on the next. */
  "on.plates": fx(300, -5, 3, (t) => {
    for (let i = 0; i < 5; i++) t.strike(i * t.vary(0.017, 0.25), plate(t.vary(470 + 60 * i, 0.05), 0.04), 0.9 - 0.14 * i, 0.0009);
    t.thump(0, 104, 0.1, 0.4);
  }),
  /** Chalk grown thick: a snail's house, a lid. */
  "on.chalk": fx(320, -4, 3, (t) => {
    t.strike(0, [...ground(118), { f: 540, t: 0.045, a: 0.6 }, { f: 1010, t: 0.03, a: 0.4 }], 1, 0.0011, 0.4);
    t.grains(0.004, 0.18, { rate: 1100, f: [1700, 4600], peak: 0.4, shape: (u) => (1 - u) ** 2.4 });
  }),
  /** Shell of theirs that stopped it. */
  "on.held": fx(250, -4, 3, (t) => {
    t.strike(0, [{ f: 206, t: 0.07, a: 1 }, ...plate(t.vary(610, 0.05), 0.045)], 1, 0.001, 0.25);
  }),
  /** Weight, under the blows that take something. Four sizes; with a tap, and a blow that is all claw, that makes six. */
  "weight.0": fx(240, -7, 1, (t) => t.thump(0, 88, 0.17, 1)),
  "weight.1": fx(360, -3, 1, (t) => {
    t.thump(0, 62, 0.28, 1);
    t.strike(0.002, ground(96), 0.35, 0.004);
  }),
  "weight.2": fx(460, -2, 1, (t) => {
    t.thump(0, 54, 0.38, 1);
    t.strike(0.002, ground(82), 0.5, 0.004);
    t.trunks(-16);
  }),
  "weight.3": fx(720, 1, 1, (t) => {
    t.thump(0, 46, 0.56, 1.2);
    t.strike(0.002, ground(66), 0.8, 0.005);
    t.crack(0.006, { f: 330, bits: 9, spread: 0.2, peak: 0.45, give: 1 });
    t.grains(0.05, 0.5, { rate: 700, f: [1200, 3600], peak: 0.22, shape: (u) => (1 - u) ** 2 });
    t.trunks(-13);
  }),

  // ---- their blows on her, by the blow's own shape ----
  "bite": fx(260, -4, 3, (t) => {
    t.strike(0, horn(t.vary(760, 0.06), 0.035), 0.9, 0.0005, 0.4);
    t.strike(0.011, horn(910, 0.03), 0.7, 0.0005, 0.4);
    t.creak(0.014, 0.07, { slips: [260, 130], body: horn(1300, 0.01), peak: 0.35, rise: 0.1, fall: 0.6 });
    t.thump(0, 108, 0.09, 0.45);
  }),
  "stab": fx(200, -5, 3, (t) => {
    t.crack(0, { f: 1850, bits: 2, spread: 0.02, peak: 0.8, give: 0.5 });
    t.creak(0.004, 0.05, { slips: [420, 260], body: horn(1400, 0.01), peak: 0.35, rise: 0.05, fall: 0.7 });
  }),
  "charge": fx(560, 0, 2, (t) => {
    t.thump(0, 62, 0.32, 1.2);
    t.strike(0, hollow(104, 0.16), 1, 0.003);
    t.crack(0.006, { f: 620, bits: 7, spread: 0.1, peak: 0.4, give: 0.7 });
    t.grains(0.04, 0.4, { rate: 1000, f: [1400, 4000], peak: 0.35, shape: (u) => (1 - u) ** 2 });
    t.trunks(-16);
  }),
  /** Boiling, some five hundred bursts a second of it. */
  "spray": fx(480, -4, 2, (t) => {
    t.strike(0, [{ f: 300, t: 0.03, a: 1 }, { f: 900, t: 0.02, a: 0.7 }], 0.8, 0.0008, 0.6);
    t.creak(0, 0.2, { slips: [510, 470], body: [{ f: 640, t: 0.008, a: 1 }, { f: 1500, t: 0.006, a: 0.8 }, { f: 2900, t: 0.004, a: 0.5 }], peak: 1, rise: 0.04, fall: 0.35, loose: 0.1 });
    t.band(0, 0.4, { f: [3200, 1500], q: 0.8, peak: 0.42, shape: (u) => swell(u, 0.04, 0.85), rough: 0.5 });
  }),
  "shove": fx(320, -3, 3, (t) => {
    t.thump(0, 78, 0.18, 1);
    t.strike(0, hollow(150, 0.08), 0.7, 0.003);
    t.creak(0.02, 0.1, { slips: [96, 60], body: plate(420, 0.02), peak: 0.35 });
  }),

  // ---- going down ----
  /** A small one: it drops in the leaves, and the legs fold. */
  "falls.small": fx(760, -6, 3, (t) => {
    t.crack(0, { f: 1300, bits: 4, spread: 0.05, peak: 0.6, give: 0.5 });
    t.strike(0.11, hollow(240, 0.07), 0.7, 0.002);
    t.grains(0.11, 0.24, { rate: 1100, f: [1500, 4200], peak: 0.45, shape: (u) => (1 - u) ** 2 });
    let at = 0.2;
    for (let i = 0; i < 6; i++) t.strike((at += 0.03 + 0.012 * i), horn(t.between(1300, 2100), 0.014), 0.24 * (1 - i / 8), 0.0004);
  }),
  /** A large one goes over on its back, rocks, and is still working its feet for a moment. */
  "falls.big": fx(1300, -2, 2, (t) => {
    t.crack(0, { f: 700, bits: 6, spread: 0.08, peak: 0.6, give: 0.8 });
    t.thump(0.17, 56, 0.34, 1.1);
    t.strike(0.17, hollow(98, 0.24), 1.1, 0.003);
    t.strike(0.172, ground(72), 0.8, 0.005);
    t.grains(0.17, 0.5, { rate: 1600, f: [1300, 4000], peak: 0.45, shape: (u) => (1 - u) ** 2 });
    t.strike(0.43, hollow(106, 0.18), 0.4, 0.003);
    t.strike(0.64, hollow(102, 0.15), 0.2, 0.003);
    let at = 0.5;
    for (let i = 0; i < 9; i++) t.strike((at += 0.035 + 0.011 * i), horn(t.between(900, 1500), 0.016), 0.2 * (1 - i / 11), 0.0005);
    t.trunks(-14);
  }),
  /** The act's great beast. The wood hears it. */
  "falls.boss": fx(3200, 3, 1, (t) => {
    t.creak(0, 0.75, { slips: [66, 17], body: hollow(120, 0.09), peak: 0.6, rise: 0.15, fall: 0.2 });
    t.crack(0.7, { f: 420, bits: 14, spread: 0.24, peak: 0.8, give: 1 });
    t.thump(0.98, 41, 0.7, 1.5);
    t.strike(0.98, hollow(63, 0.45), 1.3, 0.005);
    t.strike(0.984, ground(54), 1, 0.007);
    t.crack(0.99, { f: 300, bits: 16, spread: 0.4, peak: 0.6, give: 1 });
    t.grains(1, 1.5, { rate: 2200, f: [1100, 3900], peak: 0.5, shape: (u) => (1 - u) ** 2.2 });
    t.strike(1.52, hollow(68, 0.35), 0.45, 0.004);
    t.strike(1.93, hollow(66, 0.3), 0.2, 0.004);
    // The leaves it shook down go on arriving.
    t.grains(1.5, 1.6, { rate: 90, f: [1600, 3600], peak: 0.35, size: 0.0011, shape: (u) => swell(u, 0.2, 0.7) });
    t.trunks(-11);
  }),
} as const;
