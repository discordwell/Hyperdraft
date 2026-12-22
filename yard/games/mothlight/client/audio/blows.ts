// What a blow is made of. Each plan of cards strikes with a stuff of its own (light, a flame, a wall of water, embers, a
// hook in brine, the tide, wings), so a turn of many plays is many things striking and not one thing again. How hard is a
// second sound laid under the first, and a few takes of each keep two alike from sounding alike.

import type { AudioSound } from "../../../../packages/shell/src/game.ts";
import { bell, bubble, embers, flame, fx, glass, hz, paper, room, slosh, thud, warmth } from "./kit.ts";
import type { Synth } from "./kit.ts";

/** Stone or shell knocked: short, dull, no pitch to speak of. */
function knock(s: Synth, at: number, f: number, dur: number, peak = 1): void {
  s.modal(at, [
    { f: s.vary(f, 0.05), decay: dur, amp: 0.7 * peak },
    { f: s.vary(f * 2.37, 0.03), decay: dur * 0.5, amp: 0.3 * peak },
    { f: f * 3.9, decay: dur * 0.25, amp: 0.12 * peak },
  ]);
  s.burst({ at, dur: 0.018, type: "lowpass", freq: f * 7, q: 0.7, attack: 0.0008, peak: 0.6 * peak });
}

/** Wings: powdery air beaten `beats` times, each beat a little lighter. */
function wings(s: Synth, at: number, beats: number, gap: number, freq: number, peak = 1): void {
  for (let i = 0; i < beats; i++) {
    const t = at + i * s.vary(gap, 0.12);
    s.burst({ at: t, dur: gap * 1.1, type: "bandpass", freq: s.vary(freq, 0.12), to: freq * 0.55, q: 0.8, attack: gap * 0.25, peak: peak * 0.86 ** i });
  }
}

export const BLOWS = {
  // The first ten cards: a beam of light, a tap of glass where it lands.
  "blow.first": fx("effects", 420, -1, 3, (s) => {
    s.burst({ at: 0, dur: 0.09, type: "bandpass", freq: s.vary(1500, 0.08), to: 600, q: 0.8, attack: 0.002, peak: 0.55 });
    thud(s, 0, 128, 0.16, 0.6);
    glass(s, 0.004, s.vary(740, 0.02), 0.32, 0.3);
  }),
  // The wick: a gout of flame.
  "blow.wick": fx("effects", 520, 0, 3, (s) => {
    flame(s, 0, 0.46, 118, 0.8);
    s.burst({ at: 0, dur: 0.3, type: "bandpass", freq: 420, to: 1150, q: 0.7, attack: 0.035, peak: 0.95 });
    thud(s, 0.012, 112, 0.16, 0.4);
    embers(s, 0.03, 0.26, 9, 0.5);
  }),
  // The harbour wall: water with stone behind it.
  "blow.wall": fx("effects", 620, 0, 3, (s) => {
    knock(s, 0, 236, 0.13, 0.9);
    thud(s, 0, 88, 0.24, 0.6);
    slosh(s, 0.015, 0.5, 1050, 340, 0.95, 5);
  }),
  // The ash: embers crushed.
  "blow.ash": fx("effects", 540, 0, 3, (s) => {
    s.burst({ at: 0, dur: 0.16, type: "bandpass", freq: 780, to: 330, q: 0.6, attack: 0.002, peak: 1 });
    embers(s, 0, 0.42, 30, 1);
    thud(s, 0, 100, 0.18, 0.42);
  }),
  // The brine: a hook drawn through, wet.
  "blow.brine": fx("effects", 480, -1, 3, (s) => {
    s.burst({ at: 0, dur: 0.11, type: "bandpass", freq: s.vary(2600, 0.07), to: 850, q: 1.6, attack: 0.012, peak: 0.6 });
    slosh(s, 0.05, 0.28, 1300, 420, 0.5, 5);
    thud(s, 0.045, 135, 0.13, 0.45);
  }),
  // The tide: it gathers, then lands.
  "blow.tide": fx("effects", 760, 0, 3, (s) => {
    s.burst({ at: 0, dur: 0.6, type: "lowpass", freq: 1500, to: 300, q: 0.6, attack: 0.035, peak: 0.8 });
    s.burst({ at: 0, dur: 0.45, type: "bandpass", freq: 520, to: 330, q: 0.6, attack: 0.03, peak: 0.6 });
    thud(s, 0.02, 74, 0.34, 0.55);
    s.burst({ at: 0.09, dur: 0.5, type: "bandpass", freq: 1000, to: 2100, q: 0.6, attack: 0.16, peak: 0.16 });
    for (let i = 0; i < 4; i++) bubble(s, s.between(0.18, 0.55), s.between(300, 760), 0.1);
  }),
  // The wings: beaten air, and the tap at the end of it.
  "blow.wing": fx("effects", 340, -2, 4, (s) => {
    wings(s, 0, 4, 0.034, 1700, 0.75);
    thud(s, 0.004, 158, 0.1, 0.5);
    s.burst({ at: 0, dur: 0.012, type: "bandpass", freq: s.vary(2300, 0.1), q: 1, attack: 0.0008, peak: 0.35 });
  }),
  // Flame or an effect of the fight itself, no card's.
  "blow.stray": fx("effects", 300, -3, 3, (s) => {
    thud(s, 0, 132, 0.14, 0.7);
    s.burst({ at: 0, dur: 0.1, type: "bandpass", freq: 640, q: 0.6, attack: 0.002, peak: 1.4 });
  }),

  // How hard: laid under the blow, from 14 a hit, from 30 and from 70.
  "weight.1": fx("effects", 380, -3, 2, (s) => {
    thud(s, 0, 84, 0.28);
    s.burst({ at: 0, dur: 0.14, type: "bandpass", freq: 430, q: 0.6, attack: 0.002, peak: 1.5 });
  }),
  "weight.2": fx("effects", 900, -1, 2, (s) =>
    room(s, 0.9, 900, -7, (d) => {
      thud(d, 0, 66, 0.5);
      d.burst({ at: 0, dur: 0.26, type: "bandpass", freq: 450, to: 280, q: 0.6, attack: 0.002, peak: 2 });
    }),
  ),
  "weight.3": fx("effects", 2000, 0, 1, (s) =>
    room(s, 1.8, 900, -5, (d) => {
      thud(d, 0, 54, 0.9, 1);
      d.burst({ at: 0, dur: 0.6, type: "bandpass", freq: 560, to: 260, q: 0.6, attack: 0.003, peak: 2.4 });
      slosh(d, 0.1, 1.3, 850, 260, 0.5, 8);
    }),
  ),
  // A foe's Block takes it.
  "blow.held": fx("effects", 260, -2, 3, (s) => {
    knock(s, 0, 420, 0.12);
    s.burst({ at: 0, dur: 0.07, type: "bandpass", freq: 1500, to: 1000, q: 0.8, attack: 0.001, peak: 0.9 });
  }),

  // On you. The lantern swings on its ring; the harder it is, the lower it goes and the longer you hear it.
  "hurt.1": fx("effects", 420, -1, 3, (s) => {
    thud(s, 0, 105, 0.22);
    s.burst({ at: 0, dur: 0.13, type: "bandpass", freq: 480, q: 0.6, attack: 0.001, peak: 1.8 });
    glass(s, 0.03, s.vary(610, 0.03), 0.2, 0.16);
  }),
  "hurt.2": fx("effects", 900, 0, 2, (s) =>
    room(s, 0.8, 800, -8, (d) => {
      thud(d, 0, 76, 0.45);
      d.burst({ at: 0, dur: 0.2, type: "lowpass", freq: 620, to: 220, q: 0.7, attack: 0.001, peak: 0.7 });
      d.burst({ at: 0, dur: 0.24, type: "bandpass", freq: 460, to: 320, q: 0.6, attack: 0.001, peak: 2.2 });
      for (const [at, f] of [[0.05, 520], [0.13, 640], [0.24, 500]] as const) glass(d, at, d.vary(f, 0.03), 0.14, 0.11);
    }),
  ),
  "hurt.3": fx("effects", 2200, 2, 1, (s) =>
    room(s, 1.7, 700, -5, (d) => {
      thud(d, 0, 58, 0.9, 1);
      thud(d, 0.03, 88, 0.4, 0.5);
      d.burst({ at: 0, dur: 0.45, type: "lowpass", freq: 640, to: 130, q: 0.7, attack: 0.001, peak: 0.7 });
      d.burst({ at: 0, dur: 0.5, type: "bandpass", freq: 450, to: 280, q: 0.6, attack: 0.001, peak: 3 });
      d.burst({ at: 0, dur: 0.16, type: "bandpass", freq: 1250, to: 600, q: 0.7, attack: 0.001, peak: 1.6 });
      for (const [at, f] of [[0.06, 470], [0.16, 610], [0.3, 440], [0.52, 520]] as const) glass(d, at, d.vary(f, 0.03), 0.18, 0.1);
      warmth(d, 0.05, hz("D2"), 0.03, 1.5, 0.4);
    }),
  ),
  // Your Block takes all of it: silk and shell.
  "hurt.held": fx("effects", 340, -2, 3, (s) => {
    knock(s, 0, 240, 0.16, 0.8);
    paper(s, 0, 0.12, 900, 400, 0.4);
  }),
  // Little health left: the heart, under the blow that took it there.
  "hurt.low": fx("effects", 1700, -1, 1, (s) => {
    for (const [at, f, peak] of [[0.35, 66, 0.9], [0.58, 57, 0.7], [1.18, 66, 0.6], [1.4, 57, 0.45]] as const) {
      thud(s, at, f, 0.2, peak);
      s.burst({ at, dur: 0.09, type: "bandpass", freq: 460, to: 330, q: 0.7, attack: 0.003, peak: 1.6 * peak });
    }
  }),

  // Block: something drawn round you. A taller wall is a lower one.
  block: fx("effects", 380, -5, 3, (s) => {
    paper(s, 0, 0.14, 420, 980, 0.7);
    knock(s, 0.05, 262, 0.14, 0.55);
    warmth(s, 0.03, 262, 0.03, 0.3, 0.3);
  }),
  heal: fx("effects", 1100, -7, 1, (s) =>
    room(s, 1, 2200, -9, (d) => {
      warmth(d, 0, hz("D4"), 0.12, 0.9, 0.5);
      warmth(d, 0.12, hz("F#4"), 0.14, 0.85, 0.3);
      glass(d, 0.12, hz("A4"), 0.7, 0.2);
    }),
  ),

  // Marks put on a foe, then on you.
  "mark.bleed": fx("effects", 300, -1, 3, (s) => {
    s.tone({ type: "triangle", freq: s.vary(980, 0.06), to: 330, at: 0, dur: 0.11, attack: 0.002 });
    s.burst({ at: 0, dur: 0.06, type: "bandpass", freq: 1900, to: 1000, q: 1.2, attack: 0.002, peak: 1.1 });
    bubble(s, 0.09, s.between(420, 640), 0.5);
    bubble(s, 0.16, s.between(500, 800), 0.35);
  }),
  "mark.open": fx("effects", 420, -10, 2, (s) => {
    s.grains({ at: 0, span: 0.16, count: 10, dur: [0.003, 0.01], freq: [1300, 3000], q: 2.2, db: [-14, -4] });
    glass(s, 0.01, s.vary(1170, 0.03), 0.28, 0.4);
    glass(s, 0.05, s.vary(1244, 0.03), 0.22, 0.25);
  }),
  "mark.shake": fx("effects", 460, -6, 2, (s) => {
    const o = s.osc("triangle", s.vary(294, 0.03), 0, 0.42, 247);
    const trem = s.ctx.createGain();
    const depth = s.ctx.createGain();
    trem.gain.value = 0.55;
    depth.gain.value = 0.45;
    s.osc("sine", 13, 0, 0.42).connect(depth).connect(trem.gain);
    s.chain(o, trem, s.swell(0, 0.03, 0.18, 0.2));
  }),
  "mark.you": fx("effects", 800, -6, 2, (s) =>
    room(s, 0.8, 900, -7, (d) => {
      d.burst({ at: 0, dur: 0.5, type: "bandpass", freq: 1000, to: 380, q: 0.9, attack: 0.1, peak: 1.4 });
      warmth(d, 0, hz("Eb4"), 0.06, 0.6, 0.4);
      warmth(d, 0, hz("D4"), 0.06, 0.6, 0.4);
      warmth(d, 0, hz("D3"), 0.06, 0.6, 0.25);
    }),
  ),
  // Bleeding taking its toll at a turn's start.
  "bleed.toll": fx("effects", 420, -5, 3, (s) => {
    for (let i = 0; i < 3; i++) s.tone({ type: "sine", freq: s.vary(480 - i * 70, 0.06), to: 170, at: i * 0.07, dur: 0.12, attack: 0.002, peak: 0.7 - i * 0.15 });
    thud(s, 0, 110, 0.14, 0.4);
  }),
  // A foe made to wait.
  hush: fx("effects", 1100, -8, 1, (s) =>
    room(s, 1.1, 1500, -6, (d) => {
      d.burst({ at: 0, dur: 0.7, type: "bandpass", freq: 1900, to: 420, q: 0.7, attack: 0.2, peak: 0.4 });
      bell(d, 0.05, hz("A3"), 0.9, 0.3, 4);
    }),
  ),
  // A foe gone: the sea takes it.
  "foe.falls": fx("effects", 1500, -2, 2, (s) =>
    room(s, 1.1, 1100, -8, (d) => {
      thud(d, 0, 82, 0.35, 0.8);
      slosh(d, 0.02, 0.8, 1100, 260, 0.75, 6);
      for (let i = 0; i < 9; i++) bubble(d, 0.35 + i * d.between(0.05, 0.1), d.between(300, 900) * (1 - i * 0.05), 0.16 * 0.9 ** i);
    }),
  ),
  "keeper.falls": fx("effects", 3000, 1, 1, (s) =>
    room(s, 2.4, 1000, -5, (d) => {
      thud(d, 0, 50, 1.2, 1);
      thud(d, 0.34, 64, 0.6, 0.6);
      bell(d, 0, hz("D3"), 2.4, 0.35, 3);
      slosh(d, 0.05, 1.9, 1100, 190, 0.75, 10);
      for (let i = 0; i < 14; i++) bubble(d, 0.8 + i * d.between(0.07, 0.12), d.between(220, 800), 0.1);
    }),
  ),
} satisfies Record<string, AudioSound>;
