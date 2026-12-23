// Her shell: put on, held, broken, climbed out of, stood up, pushed over and eaten; her limbs; and what a blow does to
// her when there is nothing in its way. The moult is three sounds, so that each can wait for its own moment of the
// picture (cues.ts `MOULT`): the seam goes, she slides out, the empty suit knocks on the ground.

import { fx, ground, hollow, horn, plate, swell, timber } from "./matter.ts";
import type { Take } from "./matter.ts";
import { HARDENS } from "../stage/times.ts";

/** A plate finding its place: a latch of horn, then the seat. */
function seat(t: Take, at: number, f: number, peak: number): void {
  t.strike(at, horn(t.vary(f * 3.4, 0.04), 0.022), 0.55 * peak, 0.0002, 0.4);
  t.creak(at + 0.012, 0.035, { slips: [420, 260], body: plate(f * 2.2, 0.012), peak: 0.16 * peak });
  t.strike(at + 0.052, [{ f: f * 0.5, t: 0.06, a: 0.9 }, ...plate(f, 0.045)], peak, 0.0016, 0.2);
}

/** The seam of a shell letting go from the neck down: small tight breaks that run together and get bigger as they go. */
function seam(t: Take, at: number, dur: number, from: number, to: number, count: number): void {
  for (let i = 0; i < count; i++) {
    const u = i / (count - 1);
    // They come slowly, then in a run, and the last few are far apart: the hips are the thickest of it.
    const when = at + dur * (0.5 - 0.5 * Math.cos(Math.PI * u ** 0.86));
    const f = from * (to / from) ** u;
    t.crack(t.vary(when, 0.004), { f: t.vary(f, 0.12), bits: 2 + Math.floor(4 * u), spread: 0.03 + 0.04 * u, peak: (0.28 + 0.6 * u ** 1.5) * t.between(0.55, 1), give: 0.2 + 0.5 * u });
  }
}

export const SHELL = {
  /** Shell gained: a click and a seat. */
  "shell.on": fx(210, -5, 4, (t) => seat(t, 0, t.vary(430, 0.05), 1)),
  /** What she walks into a fight with: plate after plate from her feet up, the small ones last (company.ts, 420 ms). */
  "shell.climbs": fx(620, -7, 3, (t) => [300, 342, 390, 446, 520, 610].forEach((f, i) => seat(t, Math.max(0, 0.072 * i + t.between(-0.006, 0.006)), t.vary(f, 0.03), 0.95 - 0.09 * i))),
  /** What she has put on since her last turn dries on her, from the feet up, and the gold along its edges last (stage/told.ts HARDENS). Heard at every turn: small. */
  "shell.dries": fx(430, -11, 5, (t) => {
    const all = HARDENS.ms / 1000, blue = HARDENS.blue / 1000;
    t.creak(0, blue, { slips: [44, 120], body: plate(t.vary(560, 0.05), 0.016), peak: 0.45, rise: 0.3, fall: 0.5, loose: 0.5 });
    for (let k = 0; k < 6; k++) t.strike(blue * ((k + t.between(0.1, 0.9)) / 6), horn(t.vary(1150 + 210 * k, 0.06), 0.012), 0.55 - 0.05 * k, 0.0003, 0.5);
    t.strike(all - 0.03, plate(t.vary(1720, 0.04), 0.026), 0.42, 0.0004, 0.4);
  }),
  /** More than she can wear: it slides off and is gone. */
  "shell.over": fx(260, -15, 2, (t) => {
    t.creak(0, 0.12, { slips: [300, 170], body: plate(900, 0.014), peak: 0.7 });
    t.strike(0.15, plate(1300, 0.02), 0.6, 0.0004);
    t.strike(0.19, plate(1700, 0.016), 0.35, 0.0004);
  }),
  /** A blow her shell stops: a fist on a door, and one tick from somewhere in the plate. */
  "shell.held": fx(300, -4, 4, (t) => {
    t.strike(0, [{ f: 128, t: 0.11, a: 1.1 }, { f: 243, t: 0.07, a: 0.8 }, ...plate(t.vary(520, 0.06), 0.05)], 1, 0.0013, 0.3);
    t.crack(t.between(0.03, 0.06), { f: 2300, bits: 2, spread: 0.03, peak: 0.16, give: 0 });
    t.trunks(-19);
  }),
  /** A blow that breaks all she wore. Played lower the more it was (cues.ts). */
  "shell.breaks": fx(620, 0, 3, (t) => {
    t.crack(0, { f: t.vary(760, 0.06), bits: 16, spread: 0.2, peak: 1, give: 0.9 });
    t.crack(0.021, { f: 1150, bits: 7, spread: 0.12, peak: 0.5, give: 0.3 });
    t.thump(0, 82, 0.17, 0.5);
    // The pieces come down on chalk.
    for (let i = 0; i < 7; i++) t.strike(0.2 + 0.32 * (i / 7) ** 1.15 + t.between(0, 0.03), plate(t.between(1100, 2600), 0.02), 0.26 * (1 - i / 9) * t.between(0.5, 1), 0.0004, 0.4);
    t.trunks(-17);
  }),

  // ---- the moult ----
  // On the picture's own times (stage/told.ts MOULT): she gets down into it and it strains, 0 to 190 ms; the seam runs down her
  // back, to 380; it splits, and bits of it fly and come down; she tugs herself out of it, to 700; she comes round, to 1600.
  "moult.seam": fx(600, -1, 3, (t) => {
    t.creak(0, 0.24, { slips: [38, 150], body: plate(620, 0.03), peak: 0.5, rise: 0.7, fall: 0.15 });
    seam(t, 0.17, 0.2, 2700, 760, 15);
    // What tears between the breaks: a dry skin under the plate.
    t.band(0.18, 0.2, { f: [3100, 1100], q: 0.9, peak: 0.2, shape: (u) => u ** 1.4 * swell(u, 0.2, 0.12), rough: 0.9 });
  }),
  /** All of it at once, from the neck to the hips. */
  "moult.splits": fx(620, 1, 3, (t) => {
    t.crack(0, { f: 360, bits: 14, spread: 0.15, peak: 1.25, give: 1.1 });
    t.crack(0.028, { f: 610, bits: 6, spread: 0.09, peak: 0.5, give: 0.5 });
    t.thump(0, 66, 0.2, 0.6);
    t.trunks(-16);
  }),
  /** The bits of it in the grass, each when it is down: five or six, and one that rolls. */
  "moult.bits": fx(560, -7, 3, (t) => {
    for (const [at, a] of [[0.02, 0.8], [0.09, 1], [0.15, 0.6], [0.24, 0.8], [0.33, 0.45]] as const) {
      const f = t.between(1050, 2100), when = t.vary(at, 0.1);
      t.strike(when, plate(f, 0.022), 0.7 * a, 0.0006);
      t.grains(when, 0.05, { rate: 900, f: [1600, 4200], peak: 0.22 * a, shape: (u) => (1 - u) ** 2 });
    }
    for (let i = 0; i < 4; i++) t.strike(0.4 + 0.026 * i, plate(1500 + 90 * i, 0.014), 0.22 * (1 - i / 5), 0.0005);
  }),
  "moult.slide": fx(800, -5, 3, (t) => {
    t.wet(0, 0.31, { f: [980, 250], peak: 0.85, bubbles: 10, shape: (u) => swell(u, 0.22, 0.2) * (0.6 + 0.5 * u) });
    t.band(0, 0.3, { f: [420, 150], type: "low", peak: 0.4, rough: 0.8 });
    // The last of it comes free, as a boot does out of clay.
    t.bubble(0.315, 205, 1.1, 2.9);
    t.bubble(0.327, 410, 0.45, 2.2);
    t.band(0.31, 0.07, { f: [500, 1500], q: 1.4, peak: 0.55, shape: (u) => swell(u, 0.1, 0.8) });
    // And it runs off her.
    for (let i = 0; i < 6; i++) t.bubble(0.4 + 0.18 * (i / 6) + t.between(0, 0.02), t.between(700, 1500), 0.13);
  }),
  /** Round it to the front of it, on feet with nothing on them: two, and she is down. */
  "moult.round": fx(520, -8, 3, (t) => {
    for (const [at, a] of [[0.18, 0.7], [0.36, 1]] as const) {
      t.strike(at, [{ f: t.vary(128, 0.05), t: 0.05, a: 1 }, { f: 290, t: 0.025, a: 0.5 }], a, 0.007, 0.4);
      t.wet(at, 0.07, { f: [900, 420], peak: 0.4 * a, bubbles: 2, shape: (u) => (1 - u) ** 1.4 });
      t.grains(at, 0.08, { rate: 800, f: [1300, 3600], peak: 0.35 * a, shape: (u) => (1 - u) ** 2 });
    }
  }),
  /** The empty suit rocks once on its feet, and its big claw swings and taps. */
  "moult.knock": fx(780, -3, 3, (t) => {
    const f = t.vary(116, 0.04);
    t.strike(0, hollow(f, 0.2), 1, 0.0022, 0.25);
    t.strike(0.004, ground(88), 0.6, 0.003, 0.4);
    t.strike(0.19, hollow(f * 1.09, 0.15), 0.5, 0.0018, 0.25);
    t.strike(0.31, hollow(f * 1.05, 0.12), 0.26, 0.0018, 0.25);
    t.strike(0.42, horn(640, 0.04), 0.2, 0.0008);
    t.strike(0.55, horn(610, 0.035), 0.1, 0.0008);
    t.trunks(-15);
  }),
  /** The second and third moult of a turn: there is not much on her, and she has the knack. */
  "moult.quick": fx(680, -2, 3, (t) => {
    seam(t, 0, 0.115, 2500, 900, 8);
    t.crack(0.12, { f: 560, bits: 6, spread: 0.08, peak: 1, give: 0.6 });
    t.wet(0.12, 0.11, { f: [1000, 380], peak: 0.7, bubbles: 4 });
    t.bubble(0.23, 280, 0.6, 2.4);
    for (let i = 0; i < 3; i++) t.strike(0.33 + 0.07 * i, plate(t.between(1100, 1900), 0.02), 0.16, 0.0006);
  }),

  // ---- limbs ----
  /** One gone at the joint. */
  "limb.off": fx(420, -3, 3, (t) => {
    t.creak(0, 0.045, { slips: [130, 260], body: horn(520, 0.02), peak: 0.35, rise: 0.8, fall: 0.1 });
    t.crack(0.045, { f: 640, bits: 5, spread: 0.05, peak: 1, give: 0.8 });
    t.bubble(0.056, 240, 0.7, 2.6);
    t.wet(0.06, 0.16, { f: [760, 360], peak: 0.45, bubbles: 4 });
    t.strike(0.29, hollow(260, 0.06), 0.3, 0.0012);
    t.strike(0.35, hollow(290, 0.05), 0.14, 0.0012);
  }),
  /** One back: it fills, and the joint is tried. */
  "limb.on": fx(420, -9, 3, (t) => {
    t.wet(0, 0.2, { f: [320, 860], peak: 0.6, bubbles: 5, shape: (u) => swell(u, 0.6, 0.25) });
    t.strike(0.23, horn(980, 0.025), 0.7, 0.0004);
    t.strike(0.31, horn(860, 0.025), 0.5, 0.0004);
  }),
  /** A lost claw that still has hold of him, at the end of the turn. */
  "limb.pinch": fx(200, -9, 3, (t) => {
    t.creak(0, 0.07, { slips: [90, 210], body: horn(700, 0.02), peak: 0.6 });
    t.crack(0.07, { f: 1700, bits: 2, spread: 0.02, peak: 0.6, give: 0.2 });
  }),

  // ---- the cast ----
  /** Walked upright by its shoulders and let go. */
  "cast.stands": fx(700, -5, 2, (t) => {
    t.creak(0, 0.22, { slips: [46, 88], body: hollow(150, 0.05), peak: 0.55 });
    t.band(0.02, 0.2, { f: [700, 1100], q: 0.8, peak: 0.12, rough: 0.9 });
    t.strike(0.25, hollow(122, 0.17), 0.9, 0.0022);
    t.strike(0.26, ground(90), 0.5, 0.003);
    t.strike(0.41, hollow(130, 0.13), 0.42, 0.002);
    t.strike(0.5, plate(620, 0.03), 0.16);
    t.trunks(-17);
  }),
  /** Tips, and goes over with everything that is in it, which is nothing. */
  "cast.falls": fx(1150, 1, 2, (t) => {
    t.creak(0, 0.17, { slips: [34, 74], body: hollow(140, 0.05), peak: 0.4, rise: 0.8, fall: 0.1 });
    t.strike(0.18, hollow(92, 0.26), 1.2, 0.0028);
    t.strike(0.182, ground(70), 0.9, 0.004);
    t.thump(0.18, 58, 0.26, 0.8);
    t.crack(0.19, { f: 480, bits: 12, spread: 0.22, peak: 0.7, give: 0.6 });
    for (let i = 0; i < 9; i++) t.strike(0.27 + 0.6 * (i / 9) ** 1.3 + t.between(0, 0.03), hollow(t.between(190, 430), 0.07), 0.42 * (1 - i / 11) * t.between(0.4, 1), 0.001);
    t.trunks(-14);
  }),
  /** A blow the cast takes: nobody home. */
  "cast.held": fx(360, -5, 3, (t) => {
    t.strike(0, hollow(t.vary(138, 0.05), 0.19), 1, 0.0014, 0.3);
    t.strike(0.09, plate(780, 0.03), 0.14);
    t.trunks(-19);
  }),
  "cast.breaks": fx(760, -2, 2, (t) => {
    t.strike(0, hollow(112, 0.12), 0.8, 0.0016);
    t.crack(0.004, { f: 560, bits: 18, spread: 0.3, peak: 1, give: 0.7 });
    for (let i = 0; i < 8; i++) t.strike(0.16 + 0.42 * (i / 8) + t.between(0, 0.03), hollow(t.between(320, 760), 0.05), 0.34 * (1 - i / 10), 0.0008);
    t.trunks(-17);
  }),
  /** Three bites with the mouth shut. She has done it before. */
  "cast.eaten": fx(820, -7, 2, (t) => {
    for (const [at, f, peak] of [[0, 620, 1], [0.24, 720, 0.8], [0.47, 660, 0.62]] as const) {
      t.crack(at, { f: t.vary(f, 0.06), bits: 9, spread: 0.1, peak, give: 0.9 });
      t.wet(at + 0.05, 0.1, { f: [520, 330], peak: 0.3 * peak, bubbles: 2 });
    }
    t.wet(0.66, 0.1, { f: [260, 420], peak: 0.3, bubbles: 1 });
  }),

  // ---- on her skin ----
  /** What gets past the shell, by how much of her it takes. */
  "hurt.1": fx(260, -6, 3, (t) => {
    t.thump(0, 104, 0.12, 0.7);
    t.band(0, 0.06, { f: [900, 420], q: 0.8, peak: 0.6, shape: (u) => swell(u, 0.03, 0.9) });
    t.breath(0.05, 0.16, { peak: 0.12 });
  }),
  "hurt.2": fx(420, -2, 3, (t) => {
    t.thump(0, 86, 0.19, 1);
    t.band(0, 0.085, { f: [760, 300], q: 0.8, peak: 0.75, shape: (u) => swell(u, 0.03, 0.9) });
    t.wet(0.012, 0.1, { f: [700, 330], peak: 0.4, bubbles: 3 });
    t.breath(0.075, 0.28, { peak: 0.3, voice: 0.07 });
    t.trunks(-20);
  }),
  "hurt.3": fx(680, -1, 2, (t) => {
    t.thump(0, 68, 0.3, 1.2);
    t.crack(0, { f: 420, bits: 5, spread: 0.06, peak: 0.5, give: 1 });
    t.band(0, 0.12, { f: [640, 220], q: 0.7, peak: 0.8, shape: (u) => swell(u, 0.02, 0.92) });
    t.wet(0.02, 0.16, { f: [620, 260], peak: 0.5, bubbles: 6 });
    // The wind goes out of her, and it is a moment before she has it back.
    t.breath(0.1, 0.24, { peak: 0.42, voice: 0.13 });
    t.breath(0.45, 0.2, { into: true, peak: 0.2 });
    t.trunks(-18);
  }),
  /** Health gone without a blow: it runs out of a joint. */
  "hurt.leak": fx(300, -10, 3, (t) => {
    t.wet(0, 0.09, { f: [900, 420], peak: 0.4, bubbles: 2 });
    t.bubble(0.05, 620, 0.8, 1.9);
    t.bubble(0.15, 520, 0.5, 1.8);
  }),
  "heal": fx(640, -11, 2, (t) => {
    t.breath(0, 0.24, { into: true, peak: 0.4 });
    t.breath(0.27, 0.34, { peak: 0.6 });
    t.strike(0.3, plate(520, 0.03), 0.14, 0.001);
  }),

  // ---- what she has and what she lacks ----
  /** Might: the new muscle takes up its slack under the plate. */
  "might": fx(330, -9, 3, (t) => {
    t.creak(0, 0.24, { slips: [44, 118], body: [{ f: 190, t: 0.05, a: 1 }, { f: 370, t: 0.035, a: 0.8 }, { f: 910, t: 0.02, a: 0.4 }], peak: 1, rise: 0.6, fall: 0.2, loose: 0.08 });
    t.strike(0.25, horn(460, 0.03), 0.6, 0.001);
  }),
  /** One tight dry crack that did not go through. */
  "mark.cracked": fx(240, -6, 3, (t) => {
    t.crack(0, { f: t.vary(1350, 0.07), bits: 5, spread: 0.12, peak: 1, give: 0.25 });
  }),
  /** Knuckles on something that cannot feel them. */
  "mark.numb": fx(260, -8, 2, (t) => {
    t.strike(0, [{ f: 176, t: 0.07, a: 1 }, { f: 300, t: 0.04, a: 0.6 }], 1, 0.005, 0.1);
    t.strike(0.11, [{ f: 158, t: 0.06, a: 1 }, { f: 270, t: 0.04, a: 0.5 }], 0.6, 0.006, 0.1);
  }),
  "mark.leaking": fx(280, -9, 3, (t) => {
    t.crack(0, { f: 2100, bits: 1, spread: 0.01, peak: 0.35, give: 0 });
    t.bubble(0.05, 760, 0.8, 1.7);
    t.bubble(0.12, 600, 0.9, 1.9);
    t.bubble(0.2, 680, 0.4, 1.7);
  }),
  /** They have smelt her: two short breaths in, through whatever it is they breathe with. */
  "smelt": fx(420, -5, 3, (t) => {
    t.breath(0, 0.11, { into: true, peak: 0.8 });
    t.breath(0.14, 0.17, { into: true, peak: 1 });
    t.file(0.3, [[0, 0.08]], { teeth: [210, 330], body: horn(1500, 0.012), peak: 0.35 });
  }),
  /** A blow that finds nobody: it lands in the leaves beside her. */
  "misses": fx(330, -6, 3, (t) => {
    t.wet(0, 0.05, { f: [900, 1300], peak: 0.25, bubbles: 0 });
    t.strike(0.05, ground(104), 0.9, 0.004, 0.4);
    t.grains(0.05, 0.2, { rate: 900, f: [1500, 4200], peak: 0.7, shape: (u) => (1 - u) ** 2 });
  }),
  /** Iron under wood, twice with the heel of the hand. */
  "wedge": fx(380, -7, 2, (t) => {
    t.strike(0, [...ground(120), ...horn(1250, 0.02).map((m) => ({ ...m, a: m.a * 0.35 }))], 0.8, 0.0014);
    t.strike(0.17, [...ground(132), ...horn(1420, 0.02).map((m) => ({ ...m, a: m.a * 0.4 }))], 1, 0.0012);
    t.creak(0.18, 0.08, { slips: [120, 60], body: [{ f: 310, t: 0.03, a: 1 }], peak: 0.4 });
  }),
  /** Her hurdle set up in front of her: its two stakes go into the earth, and the split hazel takes the strain (2026-12-23, the lead). */
  "hurdle": fx(760, -6, 2, (t) => {
    for (const [at, f, a] of [[0, 92, 0.85], [0.19, 84, 1]] as const) {
      t.strike(at, [...ground(f), ...timber(t.vary(205, 0.05), 0.05).map((m) => ({ ...m, a: m.a * 0.45 }))], a, 0.003, 0.4);
      t.grains(at + 0.004, 0.09, { rate: 900, f: [500, 1500], peak: 0.3 * a, shape: (u) => (1 - u) ** 2 });
    }
    t.creak(0.31, 0.36, { slips: [38, 92], body: timber(430, 0.026), peak: 0.75, rise: 0.45, fall: 0.35, loose: 0.38 });
    for (const [at, f] of [[0.37, 1500], [0.49, 1850], [0.56, 1320]] as const) t.crack(t.vary(at, 0.02), { f, bits: 2, spread: 0.03, peak: 0.2, give: 0 });
  }),
} as const;
