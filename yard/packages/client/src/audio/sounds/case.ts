// The case, which is what the game is about: a symbol leaves a card and goes home into the step that wants it, each symbol
// with a small sound of its own and the step's note under it, one higher for each that is in; the step filled is a stamp;
// and the case closed is the best thing heard in the game: the stamp, a breath, and the tune giving way to three notes.
//
// What has a pitch is drawn in A, and played in the key of the tune that is on (audio/tunes.ts).

import type { Synth } from "../../../../shell/src/audio/synth.ts";
import { GLASS, at, bass, band, breath, chips, ding, edge, into, key, laid, match, metal, paper, pressed, push, room, struck, vibe, wood } from "../strokes.ts";
import { fx } from "./patch.ts";

/** A stamp come down on a file: the wood of its handle, the rubber on the sheet, the desk. */
export function stamp(s: Synth, t: number, weight: number): void {
  laid(s, t, weight, 1900);
  wood(s, t, 104, 0.9 * weight, 0.12);
  push(s, t, 150, 56, 0.1 + 0.05 * weight, 0.6 * weight);
  // The rubber coming off the ink again.
  s.burst({ at: t + 0.085, dur: 0.02, type: "bandpass", freq: s.vary(1250, 0.1), q: 1.4, attack: 0.004, peak: 0.16 });
}

/** A heel on a hall's boards. */
function heel(s: Synth): void {
  wood(s, 0, 148, 1, 0.07);
  s.burst({ at: 0, dur: 0.012, type: "bandpass", freq: s.vary(1700, 0.08), q: 1, attack: 0.0006, peak: 0.8 });
  s.burst({ at: s.between(0.06, 0.07), dur: 0.035, type: "bandpass", freq: 620, q: 0.8, attack: 0.004, peak: 0.4 });
}

/** A lens touched by a nail. */
function lens(s: Synth): void {
  struck(s, { at: 0, f: s.vary(1480, 0.02), peak: 0.7, ring: 0.16, modes: GLASS, dull: 0.9 });
  s.burst({ at: 0, dur: 0.005, type: "bandpass", freq: 5200, q: 0.8, attack: 0.0003, peak: 0.5 });
}

/** Something said close to an ear. */
function lips(s: Synth): void {
  push(s, 0, 210, 130, 0.035, 0.4);
  for (const [t, dur, f] of [[0.004, 0.06, 1750], [0.082, 0.085, 1300]] as const) {
    band(s, { at: t, dur, freq: [[t, s.vary(f, 0.06)], [t + dur, f * 0.8]], q: 2.6, loud: [[t, 0], [t + dur * 0.3, 1], [t + dur, 0]] });
    band(s, { at: t, dur, freq: [[t, 620], [t + dur, 520]], q: 3, loud: [[t, 0], [t + dur * 0.35, 0.8], [t + dur, 0]] });
    band(s, { at: t, dur: dur * 0.6, freq: [[t, 4600], [t + dur, 4200]], q: 1.2, loud: [[t, 0], [t + dur * 0.15, 0.3], [t + dur * 0.6, 0]] });
  }
}

/** A key turned: the wards, and the bolt going over. */
function lock(s: Synth): void {
  metal(s, 0, s.vary(1900, 0.04), 0.03, 0.55);
  const over = s.between(0.052, 0.06);
  metal(s, over, s.vary(720, 0.03), 0.07, 0.9);
  wood(s, over, 235, 0.7, 0.05);
}

/** A ledger shut. */
function book(s: Synth): void {
  paper(s, 0, 0.05, 1600, 900, 0.4);
  s.burst({ at: 0.03, dur: 0.045, type: "bandpass", freq: s.vary(760, 0.08), q: 0.6, attack: 0.0008, peak: 2.2 });
  push(s, 0.03, 165, 95, 0.06, 0.45);
  paper(s, 0.045, 0.06, 1300, 700, 0.35);
}

/** The same thing a little way off, as it leaves: what is left of it with its weight taken out. */
function lightly(s: Synth, draw: (s: Synth) => void): void {
  const f = s.filter("highpass", 520, 0.6);
  f.connect(s.out);
  draw(into(s, f));
}

const HOMES = { boot: heel, lens, lips, key: lock, book, wild: (s: Synth) => match(s, 0, 1, 0.12) } as const;

/** One is as loud as the next to an ear, which hears a heel as softer than a nail on glass at the same height (listen.ts). */
const LOUD: Readonly<Record<keyof typeof HOMES, number>> = { boot: -6, lens: -11.5, lips: -13, key: -9, book: -6.5, wild: -12.5 };
const home = (sym: keyof typeof HOMES) => fx(230, LOUD[sym], HOMES[sym], 4);
const away = (sym: keyof typeof HOMES) => fx(170, LOUD[sym] - 9, (s) => lightly(s, HOMES[sym]));

export const CASE = {
  // A symbol going home into its step.
  "sym.boot": home("boot"),
  "sym.lens": home("lens"),
  "sym.lips": home("lips"),
  "sym.key": home("key"),
  "sym.book": home("book"),
  "sym.wild": home("wild"),
  // And leaving its card for it.
  "away.boot": away("boot"),
  "away.lens": away("lens"),
  "away.lips": away("lips"),
  "away.key": away("key"),
  "away.book": away("book"),
  "away.wild": away("wild"),
  // The step's own answer under each, a note higher every time (`step` of a Sound).
  "case.note": fx(620, -14, (s) => {
    vibe(s, 0, 220, 0.55, 0.9);
    bass(s, 0, 110, 0.3, 0.35);
  }),
  // Something on wheels brought to a stand: the shoes on the iron, higher as they bite and then down with the wheel, and the
  // couplings run up one behind the other.
  "case.brake": fx(1300, -7, (s) => {
    const iron = room(s, { long: 0.6, wet: 0.3, bright: 3200 });
    for (const [f, k] of [[1900, 1], [2870, 0.55]] as const) band(iron, { at: 0, dur: 0.62, freq: [[0, s.vary(f * 0.86, 0.03)], [0.16, f], [0.62, f * 0.7]], q: 34, loud: [[0, 0], [0.05, 2.6 * k], [0.4, 1.8 * k], [0.62, 0]], shake: { hz: 31, depth: 0.45 } });
    for (const [t, k] of [[0.02, 0.7], [0.66, 1], [0.77, 0.6], [0.86, 0.35]] as const) {
      metal(s, t, s.vary(330, 0.08), 0.12, 0.7 * k);
      push(s, t, 120, 46, 0.12, 0.8 * k);
    }
  }),
  // A step filled.
  "case.stamp": fx(900, -4, (s) => {
    stamp(s, 0, 1);
    const hall = room(s, { long: 0.7, wet: 0.35, bright: 1500 });
    bass(hall, 0.012, 55, 0.8, 0.3);
    vibe(hall, 0.02, 220, 0.8, 0.32);
    vibe(hall, 0.05, 329.6, 0.75, 0.3);
  }),
  // Three stamps' worth: a hall with nobody in it, a breath let out, and the band's last chord, one bar after another.
  "case.closed": fx(3600, -6, (s) => {
    const hall = room(s, { long: 1.9, wet: 0.5, bright: 1900, near: 0.018 });
    const hard = pressed(at(hall, 2.1), 3);
    stamp(hard, 0, 1.45);
    push(s, 0, 92, 38, 0.3, 1.3);
    breath(s, 0.34, 0.75, 1050, 520, 0.4);
    bass(hall, 0.42, 55, 2.6, 0.36);
    for (const [i, f] of [220, 329.6, 392, 493.9, 523.3].entries()) vibe(hall, 0.44 + i * 0.062, f, 2.5, 0.22 - i * 0.018);
  }, 1),
  // A hunch: a match struck in a dark room, and what it shows.
  "case.hunch": fx(1100, -8, (s) => {
    match(s, 0, 0.8, 0.4);
    const hall = room(s, { long: 0.9, wet: 0.4, bright: 2200 });
    for (const [i, f] of [220, 261.6, 329.6, 493.9].entries()) vibe(hall, 0.07 + i * 0.07, f, 0.8, 0.3);
  }, 2),
  // Nothing came of it: he goes on as he can.
  "case.floor": fx(760, -10, (s) => {
    bass(s, 0, 73.4, 0.4, 0.7);
    bass(s, 0.19, 55, 0.5, 0.8);
  }, 2),
  // Symbols nobody wanted, on the floor.
  "case.lost": fx(320, -12, (s) => {
    for (const t of [0, 0.07, 0.12]) edge(s, t + s.between(0, 0.012), s.vary(1500, 0.15), 0.7);
    push(s, 0, 190, 84, 0.16, 0.3);
  }),
  // Put by for the next door.
  "case.held": fx(210, -15, (s) => {
    paper(s, 0, 0.06, 1200, 2000, 0.7);
    metal(s, 0.055, 1250, 0.05, 0.4);
    laid(s, 0.055, 0.3, 1700);
  }),
  // The step is typed again.
  "case.typewriter": fx(980, -13, (s) => {
    const keys = 11 + Math.floor(s.rng() * 6);
    let t = 0;
    for (let i = 0; i < keys && t < 0.7; i++) {
      key(s, t, s.vary(0.8, 0.2));
      t += s.rng() < 0.15 ? s.between(0.1, 0.14) : s.between(0.042, 0.072);
    }
    ding(s, t + 0.02, 1900, 0.28, 0.22);
  }),
  // The next door of the case: its handle, and the hinge.
  "case.beat": fx(640, -10, (s) => {
    metal(s, 0, 820, 0.05, 0.6);
    wood(s, 0.03, 172, 0.6, 0.08);
    hinge(s, 0.08, 0.34, 0.5);
  }),
  // The rival's meter is full.
  "case.sting": fx(1200, -4, (s) => {
    const hall = room(s, { long: 1.1, wet: 0.45, bright: 1600 });
    for (const t of [0, 0.075, 0.15]) wood(hall, t, 190, 0.7 + t * 2, 0.06);
    bass(hall, 0.15, 58.3, 0.9, 0.7);
    vibe(hall, 0.15, 311.1, 0.9, 0.25);
    vibe(hall, 0.15, 440, 0.9, 0.22);
  }, 1),
  // A case begins: a door opened on a street, and two notes under it.
  "case.open": fx(1900, -6, (s) => {
    const hall = room(s, { long: 1.2, wet: 0.4, bright: 1700 });
    metal(hall, 0, 760, 0.05, 0.5);
    wood(hall, 0.035, 150, 0.6, 0.07);
    hinge(hall, 0.08, 0.42, 0.55);
    wood(hall, 0.6, 88, 1.1, 0.14);
    push(hall, 0.6, 110, 48, 0.2, 0.7);
    bass(hall, 0.74, 55, 1, 0.5);
    vibe(hall, 0.8, 261.6, 0.9, 0.2);
  }, 2),
  "pen.scratch": fx(230, -17, (s) => {
    paper(s, 0, 0.07, 2300, 3300, 0.8, 2);
    paper(s, 0.085, 0.09, 3200, 2000, 1, 2);
    edge(s, 0.18, 2600, 0.35);
  }),
  "pencil.scratch": fx(420, -19, (s) => {
    let t = 0;
    for (let i = 0; i < 5; i++) {
      const dur = s.between(0.035, 0.07);
      paper(s, t, dur, s.vary(1500, 0.15), s.vary(2100, 0.15), s.vary(0.8, 0.2), 1.6);
      t += dur + s.between(0.008, 0.025);
    }
  }),
  "paper.flick": fx(110, -19, (s) => {
    paper(s, 0, 0.07, 1300, 2600, 1, 1.2);
    edge(s, 0.06, 2300, 0.4);
  }, 4),
  "paper.tear": fx(520, -11, (s) => {
    s.grains({ at: 0, span: 0.32, count: 52, dur: [0.004, 0.014], freq: [900, 3800], q: 2, db: [-9, 0], accel: 0.8 });
    paper(s, 0, 0.33, 1300, 2900, 0.6, 1.2);
    paper(s, 0.34, 0.12, 2100, 900, 0.6);
  }),
  "paper.crumple": fx(520, -13, (s) => {
    s.grains({ at: 0, span: 0.38, count: 58, dur: [0.002, 0.011], freq: [900, 4800], q: 1.6, db: [-15, 0] });
    paper(s, 0, 0.36, 1200, 1700, 0.35);
    chips(s, 0.4, 0.06, 4, [-18, -9], [700, 1800]);
  }),
} as const;

/** A hinge that wants oil: it sticks and slips, and sings a little as it goes. */
export function hinge(s: Synth, t: number, dur: number, peak: number): void {
  for (let at = t; at < t + dur; ) {
    const u = (at - t) / dur, f = 330 + 170 * Math.sin(Math.PI * u);
    s.burst({ at, dur: 0.012, type: "bandpass", freq: s.vary(f, 0.03), q: 9, attack: 0.0008, peak: peak * 2.4 * Math.sin(Math.PI * Math.min(1, u + 0.12)) });
    s.burst({ at, dur: 0.008, type: "bandpass", freq: s.vary(f * 2.7, 0.03), q: 8, attack: 0.0006, peak: peak * 1.1 * Math.sin(Math.PI * Math.min(1, u + 0.12)) });
    at += 1 / s.vary(34 + 42 * Math.sin(Math.PI * u), 0.2);
  }
}
