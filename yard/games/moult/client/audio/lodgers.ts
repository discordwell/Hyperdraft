// What is heard of Hasp's beasts and people. In the wood they came through leaves; here it is boards, stone, iron and
// what is behind a wall. Four of them are men at work, and sound like the work.

import { fx, hollow, horn, plate, swell, timber } from "./matter.ts";
import type { Body, Take } from "./matter.ts";

/** Feet with hooks on them, over boards. */
const boards = (t: Take, at: number, dur: number, every: number, peak: number, f = 620): void => {
  for (let s = at; s < at + dur; s += every * t.between(0.7, 1.3)) t.strike(s, [{ f: t.vary(f, 0.18), t: 0.018, a: 1 }, { f: t.vary(f * 2.7, 0.2), t: 0.008, a: 0.6 }], peak * t.between(0.4, 1), 0.0005, 0.5);
};
/** Small ironmongery: dull, and gone before it can ring. */
const iron = (f: number, t = 0.03): Body => [{ f, t, a: 1 }, { f: f * 1.63, t: t * 0.7, a: 0.8 }, { f: f * 2.71, t: t * 0.5, a: 0.5 }];
const boardFloor: Body = timber(112, 0.12);

export const LODGERS = {
  // ---- the Victualler's Men ----
  /** One of them coughs, behind his hand, so as not to disturb anybody. */
  "man.voice": fx(620, -13, 3, (t) => {
    for (const [at, peak] of [[0, 1], [0.21, 0.7]] as const) {
      t.band(at, 0.1, { f: [900, 520], q: 1.1, peak: 0.7 * peak, shape: (u) => (1 - u) ** 1.6 });
      t.throat(at + 0.006, 0.09, { f: [132, 96], mouth: 460, peak: 0.6 * peak });
    }
    t.band(0.4, 0.18, { f: [1700, 1100], q: 0.7, peak: 0.12, rough: 0.6 });
  }),
  /** A long knife down a wet stone, and back. */
  "man.sharpens": fx(980, -10, 3, (t) => {
    for (const [at, up] of [[0, false], [0.44, true]] as const) {
      t.band(at, 0.36, { f: up ? [2300, 3500] : [3400, 2100], q: 1.8, peak: 0.6, rough: 0.35, shape: (u) => swell(u, 0.18, 0.12) });
      t.creak(at, 0.36, { slips: up ? [310, 430] : [420, 290], body: [{ f: 1900, t: 0.006, a: 1 }, { f: 760, t: 0.012, a: 0.6 }], peak: 0.25, loose: 0.3 });
    }
  }),

  // ---- the Sabre Wasp ----
  "wasp.voice": fx(1000, -10, 2, (t) => {
    t.wings(0, 0.8, { f: [148, 139], mouth: 900, peak: 0.8, air: 0.55, shape: (u) => swell(u, 0.4, 0.4) });
    t.strike(0.8, horn(1500, 0.016), 0.4, 0.0004);
  }),
  /** Her feelers on your plate, and she is listening to what each tap comes back as. */
  "wasp.feels": fx(1150, -9, 2, (t) => {
    let at = 0;
    for (let i = 0; i < 13; i++) {
      const thin = i === 9 || i === 10 || i === 12;
      t.strike(at, thin ? hollow(520, 0.05) : plate(980, 0.02), thin ? 0.9 : 0.5, 0.0003);
      at += i === 8 ? 0.22 : t.between(0.05, 0.085);
    }
  }),
  /** Not a stab. It is worked in. */
  "wasp.drills": fx(1100, -3, 2, (t) => {
    t.strike(0, plate(620, 0.04), 0.7, 0.0005);
    for (let i = 0; i < 5; i++) t.creak(0.03 + i * 0.14, 0.12, { slips: [120 + 34 * i, 180 + 40 * i], body: plate(540 + 60 * i, 0.018), peak: 0.5 + 0.1 * i, rise: 0.2, fall: 0.3 });
    t.crack(0.74, { f: 880, bits: 4, spread: 0.05, peak: 1, give: 0.7 });
    t.wet(0.76, 0.22, { f: [700, 420], peak: 0.6, bubbles: 4 });
    t.thump(0.74, 82, 0.16, 0.7);
  }),

  // ---- the Chinch ----
  "chinch.voice": fx(520, -12, 3, (t) => {
    boards(t, 0, 0.42, 0.028, 0.6, 1250);
    t.band(0, 0.44, { f: [2600, 1900], q: 0.8, peak: 0.16, rough: 0.8 });
  }),
  /** It fills. What was slack goes tight. */
  "chinch.drinks": fx(1150, -6, 2, (t) => {
    t.wet(0, 0.62, { f: [260, 620], peak: 0.9, bubbles: 9, shape: (u) => swell(u, 0.6, 0.12) });
    t.creak(0.24, 0.55, { slips: [34, 128], body: [{ f: 410, t: 0.02, a: 1 }, { f: 980, t: 0.012, a: 0.7 }], peak: 0.55, rise: 0.8, fall: 0.08 });
    t.bubble(0.84, 210, 0.7, 1.3);
  }),

  // ---- the Dubber ----
  /** Two picks in a lock. */
  "dubber.voice": fx(760, -9, 3, (t) => {
    let at = 0;
    for (let i = 0; i < 9; i++) t.strike((at += t.between(0.035, 0.1)), iron(t.between(1700, 2900), 0.012), t.between(0.2, 0.7), 0.0003);
    t.strike(at + 0.07, iron(760, 0.03), 0.8, 0.0006);
  }),
  /** Leather through a buckle, and a side of you comes loose. */
  "strap.goes": fx(620, -6, 3, (t) => {
    t.creak(0, 0.2, { slips: [70, 150], body: [{ f: 540, t: 0.02, a: 1 }, { f: 1180, t: 0.012, a: 0.5 }], peak: 0.7, rise: 0.6, fall: 0.1 });
    t.strike(0.21, iron(1320, 0.022), 0.7, 0.0004);
    t.band(0.22, 0.13, { f: [1900, 1000], q: 0.8, peak: 0.45, rough: 0.5, shape: (u) => (1 - u) ** 1.3 });
    t.strike(0.37, plate(310, 0.07), 0.9, 0.0014);
    t.strike(0.44, plate(350, 0.05), 0.4, 0.0012);
  }),
  "bodkin": fx(260, -4, 3, (t) => {
    t.strike(0, iron(1050, 0.02), 0.8, 0.0002);
    t.crack(0.002, { f: 1450, bits: 2, spread: 0.02, peak: 0.7, give: 0.9 });
    t.wet(0.012, 0.12, { f: [820, 440], peak: 0.45, bubbles: 2 });
    t.thump(0.002, 96, 0.1, 0.55);
  }),

  // ---- the Spitter ----
  "spitter.voice": fx(1020, -9, 2, (t) => {
    for (const at of [0, 0.3, 0.66]) t.strike(at, [{ f: t.vary(430, 0.1), t: 0.02, a: 1 }, { f: 1150, t: 0.01, a: 0.5 }], 0.8, 0.0016);
    t.wet(0.7, 0.18, { f: [380, 560], peak: 0.25, bubbles: 3 });
  }),
  /** From side to side, too fast to see, and then it draws together. */
  "spitter.spits": fx(900, -4, 2, (t) => {
    for (let i = 0; i < 6; i++) t.band(i * 0.014, 0.018, { f: [3600 - 260 * i, 2100], q: 1, peak: 0.9, shape: (u) => 1 - u });
    t.strike(0.09, plate(420, 0.04), 0.6, 0.002);
    t.wet(0.09, 0.2, { f: [900, 500], peak: 0.7, bubbles: 6 });
    t.creak(0.3, 0.5, { slips: [38, 92], body: [{ f: 340, t: 0.02, a: 1 }, { f: 890, t: 0.012, a: 0.8 }], peak: 0.5, rise: 0.3, fall: 0.3, loose: 0.4 });
  }),
  "glued": fx(520, -8, 2, (t) => {
    t.wet(0, 0.3, { f: [560, 300], peak: 0.7, bubbles: 5 });
    t.creak(0.14, 0.32, { slips: [60, 30], body: [{ f: 420, t: 0.02, a: 1 }, { f: 1040, t: 0.012, a: 0.6 }], peak: 0.5, loose: 0.4 });
  }),

  // ---- Long-legs ----
  "legs.voice": fx(700, -10, 3, (t) => { for (let i = 0; i < 5; i++) t.strike(0.13 * i + t.between(0, 0.03), [{ f: t.between(700, 980), t: 0.03, a: 1 }, { f: 2300, t: 0.008, a: 0.5 }], t.between(0.4, 0.9), 0.0006); }),
  /** Round and round on its own feet, until you cannot say where it is. */
  "legs.whirls": fx(900, -9, 2, (t) => t.band(0, 0.78, { f: [420, 980], q: 1.6, peak: 0.9, shape: (u) => swell(u, 0.2, 0.35) * (0.25 + 0.75 * Math.abs(Math.sin(Math.PI * (5 * u + 11 * u * u)))) })),
  "legs.line": fx(560, -9, 2, (t) => {
    t.band(0, 0.26, { f: [2900, 4300], q: 3, peak: 0.45, shape: (u) => swell(u, 0.1, 0.3) });
    t.strike(0.27, plate(560, 0.03), 0.6, 0.001);
    t.strike(0.3, [{ f: 132, t: 0.16, a: 1 }, { f: 265, t: 0.09, a: 0.6 }, { f: 402, t: 0.05, a: 0.5 }], 0.6, 0.001);
  }),

  // ---- the Blackbeetle ----
  /** Runs, stops, runs. */
  "beetle.voice": fx(760, -10, 3, (t) => {
    boards(t, 0, 0.24, 0.017, 0.8);
    boards(t, 0.42, 0.2, 0.015, 0.9);
    t.band(0, 0.66, { f: [1500, 1200], q: 0.6, peak: 0.1, rough: 0.9 });
  }),
  "beetle.feelers": fx(820, -14, 2, (t) => t.file(0, [[0, 0.24], [0.38, 0.27]], { teeth: [210, 330], body: horn(1700, 0.006), peak: 0.7 })),
  /** It comes off, and goes a little way on its own. The rest gets up. */
  "beetle.head": fx(1500, -3, 1, (t) => {
    t.crack(0, { f: 860, bits: 5, spread: 0.06, peak: 1, give: 0.8 });
    for (const [at, a] of [[0.16, 0.7], [0.29, 0.45], [0.38, 0.3], [0.44, 0.18]] as const) t.strike(at, hollow(540, 0.05), a, 0.0008);
    boards(t, 0.78, 0.5, 0.05, 0.9, 520);
  }),

  // ---- the Chucker-out ----
  "claw.voice": fx(900, -7, 2, (t) => {
    t.creak(0, 0.5, { slips: [24, 62], body: hollow(170, 0.09), peak: 0.9, rise: 0.5, fall: 0.15 });
    t.throat(0.52, 0.22, { f: [96, 78], mouth: 340, peak: 0.6 });
    t.strike(0.6, boardFloor, 0.6, 0.004);
  }),
  /** A tray. */
  "claw.sham": fx(520, -5, 1, (t) => {
    const tin: Body = [{ f: 480, t: 0.09, a: 1 }, { f: 905, t: 0.07, a: 0.9 }, { f: 1610, t: 0.05, a: 0.7 }, { f: 2580, t: 0.03, a: 0.4 }];
    t.strike(0, tin, 1, 0.0005);
    t.strike(0.09, tin, 0.35, 0.0007);
    t.strike(0.15, tin, 0.2, 0.0007);
  }),
  "claw.real": fx(520, -3, 1, (t) => {
    t.strike(0, horn(150, 0.1), 1.2, 0.002);
    t.strike(0.001, timber(260, 0.05), 0.6, 0.001);
    t.thump(0, 58, 0.25, 0.9);
  }),
  /** Its whole weight, come down shut. */
  "claw.shut": fx(700, 1, 2, (t) => {
    t.strike(0, horn(132, 0.11), 1.2, 0.0016);
    t.strike(0.004, plate(260, 0.08), 0.9, 0.0008);
    t.crack(0.006, { f: 520, bits: 8, spread: 0.13, peak: 0.8, give: 0.8 });
    t.thump(0, 56, 0.34, 1.1);
    t.strike(0.05, boardFloor, 0.6, 0.004);
  }),

  // ---- the Earwig ----
  /** Turning them over, one at a time. */
  "earwig.cleans": fx(1000, -13, 3, (t) => {
    for (let i = 0; i < 4; i++) {
      t.wet(0.23 * i, 0.15, { f: [640, 900], peak: 0.6, bubbles: 1 });
      t.strike(0.23 * i + 0.16, [{ f: 510, t: 0.03, a: 1 }, { f: 1220, t: 0.012, a: 0.4 }], 0.4, 0.002);
    }
  }),
  "earwig.roused": fx(780, -4, 1, (t) => {
    t.band(0, 0.34, { f: [1200, 2700], q: 0.8, peak: 0.6, rough: 0.4, shape: (u) => swell(u, 0.5, 0.2) });
    boards(t, 0.08, 0.4, 0.022, 0.9, 430);
    t.strike(0.5, horn(410, 0.05), 1, 0.0006);
    t.strike(0.56, horn(436, 0.05), 0.8, 0.0006);
  }),
  /** Two hooks that meet behind you. */
  "pincers": fx(460, -1, 3, (t) => {
    t.creak(0, 0.07, { slips: [180, 320], body: horn(520, 0.02), peak: 0.5, rise: 0.7, fall: 0.05 });
    t.strike(0.07, horn(330, 0.06), 1, 0.0004);
    t.strike(0.074, horn(352, 0.06), 0.9, 0.0004);
    t.crack(0.078, { f: 900, bits: 5, spread: 0.07, peak: 0.7, give: 0.7 });
    t.thump(0.07, 82, 0.18, 0.8);
  }),
  "eggs.hatch": fx(1650, -6, 1, (t) => {
    for (let i = 0; i < 16; i++) t.crack(1.05 * (i / 16) ** 0.8, { f: t.between(1500, 2600), bits: 2, spread: 0.02, peak: t.between(0.3, 0.8), give: 0.3 });
    t.wet(0.2, 0.9, { f: [900, 1300], peak: 0.35, bubbles: 16 });
    boards(t, 0.7, 0.7, 0.013, 0.6, 1700);
  }),

  // ---- the Thumb-splitter ----
  /** Two eyes on stalks, going different ways. */
  "splitter.voice": fx(900, -8, 2, (t) => {
    t.wet(0, 0.2, { f: [700, 960], peak: 0.5, bubbles: 2 });
    t.wet(0.31, 0.16, { f: [820, 600], peak: 0.45, bubbles: 1 });
    for (let i = 0; i < 4; i++) t.strike(0.58 + 0.07 * i, plate(360 + 22 * i, 0.03), 0.5, 0.0009);
  }),
  /** The arm goes back until something in it catches. */
  "splitter.folds": fx(900, -6, 1, (t) => {
    t.creak(0, 0.6, { slips: [40, 210], body: horn(290, 0.04), peak: 0.8, rise: 0.8, fall: 0.03 });
    t.strike(0.62, horn(880, 0.025), 1, 0.0002);
    t.strike(0.63, hollow(210, 0.06), 0.5, 0.0008);
  }),
  /** Nothing before it, and very little after. */
  "splitter.fist": fx(420, 1, 3, (t) => {
    t.strike(0, [{ f: 390, t: 0.05, a: 1 }, { f: 1120, t: 0.025, a: 1 }, { f: 2750, t: 0.01, a: 0.8 }], 1.2, 0.00016, 0.4);
    t.thump(0, 88, 0.2, 1.2);
    t.band(0.001, 0.06, { f: [2600, 700], q: 0.5, peak: 0.8, shape: (u) => (1 - u) ** 3 });
    t.trunks(-15);
  }),

  // ---- the Queue ----
  /** Everybody moves up half a pace. */
  "queue.voice": fx(1100, -10, 2, (t) => {
    for (let i = 0; i < 4; i++) {
      const at = 0.17 * i;
      t.band(at, 0.13, { f: [700, 480], q: 0.7, peak: 0.4, rough: 0.7 });
      t.strike(at + 0.12, plate(t.vary(300 + 60 * i, 0.05), 0.04), 0.7, 0.0014);
    }
    t.throat(0.86, 0.12, { f: [148, 130], mouth: 620, peak: 0.35 });
  }),

  // ---- the Death-watch ----
  /** Six, quickly, with its forehead. */
  "watch.knocks": fx(1050, -6, 2, (t) => { for (let i = 0; i < 7; i++) t.strike(0.112 * i, timber(t.vary(345, 0.02), 0.07), 0.75 + 0.04 * i, 0.0009, 0.2); }),
  "watch.listens": fx(1300, -9, 1, (t) => {
    t.creak(0, 0.4, { slips: [14, 26], body: timber(180, 0.08), peak: 0.6 });
    t.strike(0.7, timber(345, 0.07), 0.9, 0.0009);
    t.strike(0.86, timber(345, 0.07), 0.9, 0.0009);
  }),
  "watch.plaster": fx(760, -4, 2, (t) => {
    t.grains(0, 0.6, { rate: 1500, f: [700, 2600], size: 0.001, peak: 0.6, shape: (u) => (1 - u) ** 1.4 });
    t.strike(0.01, [{ f: 170, t: 0.05, a: 1 }, { f: 330, t: 0.035, a: 0.8 }, { f: 710, t: 0.02, a: 0.5 }], 1, 0.003, 0.7);
    t.strike(0.13, [{ f: 240, t: 0.04, a: 1 }, { f: 480, t: 0.03, a: 0.7 }], 0.5, 0.002, 0.7);
    t.thump(0.008, 74, 0.2, 0.7);
  }),
  /** Ten years of it have been eaten from inside. */
  "ceiling": fx(2400, 3, 1, (t) => {
    t.creak(0, 0.42, { slips: [16, 60], body: timber(120, 0.12), peak: 0.8, rise: 0.8, fall: 0.05 });
    t.crack(0.42, { f: 330, bits: 12, spread: 0.25, peak: 1, give: 1 });
    t.thump(0.5, 44, 0.7, 1.5);
    t.strike(0.5, timber(82, 0.25), 1.2, 0.004);
    for (let i = 0; i < 12; i++) t.strike(0.52 + 0.9 * (i / 12) ** 1.4, timber(t.between(110, 420), 0.09), 0.8 * (1 - i / 14), 0.002);
    t.grains(0.5, 1.7, { rate: 2400, f: [500, 2600], size: 0.001, peak: 0.55, shape: (u) => (1 - u) ** 1.7 });
    t.trunks(-13);
  }),

  // ---- Number Nine ----
  /** Somebody has touched one of the lines. */
  "nine.voice": fx(1500, -6, 2, (t) => {
    t.strike(0, [{ f: 116, t: 0.55, a: 1 }, { f: 233, t: 0.36, a: 0.7 }, { f: 351, t: 0.22, a: 0.5 }, { f: 588, t: 0.1, a: 0.4 }], 0.9, 0.0012);
    t.creak(0.7, 0.55, { slips: [13, 38], body: timber(205, 0.09), peak: 0.6, rise: 0.6, fall: 0.3 });
    t.strike(1.3, [{ f: 310, t: 0.05, a: 1 }, { f: 770, t: 0.02, a: 0.4 }], 0.4, 0.003);
  }),
  "nine.shuts": fx(1200, -1, 1, (t) => {
    t.creak(0, 0.3, { slips: [44, 90], body: timber(230, 0.07), peak: 0.6, rise: 0.5, fall: 0.05 });
    t.thump(0.3, 60, 0.4, 1);
    t.strike(0.3, timber(98, 0.24), 1.2, 0.003);
    t.band(0.31, 0.3, { f: [420, 200], q: 0.6, peak: 0.4, shape: (u) => (1 - u) ** 2 });
    t.strike(0.52, iron(620, 0.05), 0.6, 0.0008);
    t.trunks(-15);
  }),
  "nine.comes": fx(800, 1, 1, (t) => {
    t.strike(0, timber(126, 0.18), 1.2, 0.001);
    t.strike(0.07, timber(98, 0.18), 0.8, 0.003);
    boards(t, 0.02, 0.2, 0.02, 0.8, 240);
    t.thump(0.1, 60, 0.34, 1.1);
    t.crack(0.1, { f: 560, bits: 8, spread: 0.14, peak: 0.8, give: 0.9 });
  }),
  "nine.drags": fx(900, -2, 2, (t) => {
    t.strike(0, horn(260, 0.06), 0.9, 0.0008);
    t.creak(0.04, 0.6, { slips: [90, 46], body: timber(170, 0.06), peak: 0.8, rise: 0.1, fall: 0.3, loose: 0.35 });
    t.band(0.04, 0.6, { f: [900, 500], q: 0.7, peak: 0.35, rough: 0.8 });
    t.strike(0.64, timber(104, 0.12), 0.9, 0.003);
  }),
  /** Two of them, as long as your forearm, one after the other. */
  "nine.fangs": fx(620, 1, 1, (t) => {
    for (const at of [0, 0.045]) { t.crack(at, { f: 700, bits: 4, spread: 0.05, peak: 1, give: 1 }); t.strike(at, horn(280, 0.05), 0.7, 0.0004); }
    t.thump(0, 66, 0.3, 1.1);
    t.wet(0.07, 0.36, { f: [620, 240], peak: 0.7, bubbles: 7 });
  }),

  // ---- the Robber ----
  /** Ten feet on the front of a house. */
  "robber.voice": fx(1300, -6, 2, (t) => {
    for (let i = 0; i < 10; i++) { const at = 0.105 * i + t.between(0, 0.03); t.strike(at, [{ f: t.between(380, 640), t: 0.03, a: 1 }, { f: t.between(1300, 1900), t: 0.014, a: 0.7 }], t.between(0.5, 1), 0.0005); if (i % 3 === 1) t.grains(at + 0.02, 0.2, { rate: 260, f: [1100, 2600], peak: 0.35 }); }
    t.creak(0.1, 0.9, { slips: [18, 30], body: hollow(120, 0.1), peak: 0.35 });
  }),
  "robber.climbs": fx(1500, -6, 1, (t) => {
    let at = 0;
    for (let i = 0; i < 13; i++) { t.strike(at, [{ f: 330 + 38 * i, t: 0.03, a: 1 }, { f: 1200 + 60 * i, t: 0.013, a: 0.7 }], 0.95 - 0.045 * i, 0.0006); at += 0.13 - 0.004 * i; }
    t.grains(0.1, 1.2, { rate: 380, f: [900, 2400], peak: 0.4, shape: (u) => 1 - 0.7 * u });
  }),
  "robber.pinches": fx(560, 0, 2, (t) => {
    t.creak(0, 0.16, { slips: [30, 80], body: horn(220, 0.05), peak: 0.7, rise: 0.8, fall: 0.03 });
    t.crack(0.16, { f: 460, bits: 9, spread: 0.12, peak: 1, give: 1 });
    t.strike(0.16, horn(168, 0.08), 0.9, 0.0008);
    t.thump(0.16, 62, 0.28, 1);
  }),
  "robber.lands": fx(1100, 2, 1, (t) => {
    t.band(0, 0.13, { f: [300, 700], q: 0.7, peak: 0.3, shape: (u) => u * u });
    t.thump(0.13, 46, 0.5, 1.4);
    t.strike(0.13, hollow(88, 0.2), 1.1, 0.004);
    t.crack(0.134, { f: 430, bits: 12, spread: 0.22, peak: 0.7, give: 0.9 });
    for (let i = 0; i < 8; i++) t.strike(0.16 + 0.03 * i, [{ f: t.between(380, 620), t: 0.03, a: 1 }], 0.5, 0.0006);
    t.trunks(-14);
  }),
  /** It has the last thing you used. */
  "robber.takes": fx(480, -6, 2, (t) => {
    t.band(0, 0.11, { f: [1500, 3000], q: 1, peak: 0.5, shape: (u) => swell(u, 0.6, 0.1) });
    t.strike(0.12, horn(540, 0.03), 0.9, 0.0005);
    t.creak(0.14, 0.24, { slips: [60, 34], body: horn(420, 0.03), peak: 0.4 });
  }),
  /** Your things, a coffee pot, and nine spoons. */
  "robber.drops": fx(1300, -4, 1, (t) => {
    for (let i = 0; i < 15; i++) t.strike(0.75 * (i / 15) ** 1.5 + t.between(0, 0.03), i % 4 === 0 ? hollow(t.between(300, 420), 0.07) : iron(t.between(1100, 2300), 0.035), t.between(0.35, 0.9) * (1 - i / 22), 0.0005);
  }),

  // ---- the Victualler ----
  /** The ladle, on the rim, twice; and something goes on simmering. */
  "cook.voice": fx(1600, -7, 2, (t) => {
    const copper: Body = [{ f: 232, t: 0.16, a: 1 }, { f: 521, t: 0.12, a: 0.8 }, { f: 1010, t: 0.07, a: 0.5 }, { f: 1730, t: 0.03, a: 0.3 }];
    t.strike(0, copper, 0.8, 0.0014);
    t.strike(0.2, copper, 0.6, 0.0014);
    for (let i = 0; i < 26; i++) t.bubble(t.between(0.2, 1.3), t.between(150, 420), t.between(0.08, 0.35), 1.5);
  }),
  "cook.ladle": fx(460, -2, 2, (t) => {
    t.strike(0, [{ f: 214, t: 0.08, a: 1 }, { f: 480, t: 0.05, a: 0.8 }, { f: 1130, t: 0.03, a: 0.5 }], 1, 0.0012);
    t.strike(0.002, plate(330, 0.06), 0.8, 0.0012);
    t.thump(0, 76, 0.22, 0.9);
    t.band(0.02, 0.2, { f: [2200, 900], q: 0.7, peak: 0.3, rough: 0.5, shape: (u) => (1 - u) ** 2 });
  }),
  /** An iron rake through what is under the copper. */
  "cook.rakes": fx(1100, -8, 1, (t) => {
    for (const at of [0, 0.42]) { t.creak(at, 0.34, { slips: [90, 60], body: iron(640, 0.02), peak: 0.5, loose: 0.4 }); t.grains(at, 0.4, { rate: 800, f: [600, 2200], size: 0.0012, peak: 0.6 }); }
    t.strike(0.86, iron(520, 0.05), 0.6, 0.0008);
  }),
  "cook.cleaver": fx(520, 2, 1, (t) => {
    t.strike(0, [{ f: 760, t: 0.03, a: 1 }, { f: 1690, t: 0.018, a: 0.7 }], 0.8, 0.0002);
    t.crack(0.002, { f: 640, bits: 6, spread: 0.08, peak: 1, give: 1 });
    t.strike(0.012, timber(128, 0.14), 1.2, 0.0016);
    t.thump(0.01, 64, 0.3, 1.1);
  }),
  /** You have gone red. He has a cracker for the claws. */
  "cook.eats": fx(1500, 1, 1, (t) => {
    t.creak(0, 0.34, { slips: [24, 150], body: plate(420, 0.03), peak: 0.8, rise: 0.85, fall: 0.03 });
    t.crack(0.35, { f: 420, bits: 12, spread: 0.16, peak: 1.1, give: 1 });
    t.thump(0.35, 60, 0.34, 1.1);
    t.wet(0.5, 0.5, { f: [420, 240], peak: 0.8, bubbles: 9 });
    t.crack(1.05, { f: 760, bits: 5, spread: 0.08, peak: 0.6, give: 0.6 });
  }),
  /** Cold water, or as good as. */
  "cook.cools": fx(1100, -8, 1, (t) => t.band(0, 1, { f: [3400, 1500], q: 0.5, peak: 0.8, rough: 0.3, shape: (u) => swell(u, 0.05, 0.9) * (1 - 0.6 * u) })),
} as const;
