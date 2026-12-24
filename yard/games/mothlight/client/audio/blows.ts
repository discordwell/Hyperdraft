// What a blow is made of. Each plan of cards strikes with a stuff of its own (light, a flame, a wall of water, embers, a
// hook in brine, the tide, wings), so a turn of many plays is many things striking and not one thing again. How hard is a
// second sound laid under the first, and a few takes of each keep two alike from sounding alike.

import type { AudioSound } from "../../../../packages/shell/src/game.ts";
import { bell, bubble, embers, flame, fx, glass, hz, lampglass, paper, room, slosh, thud, warmth } from "./kit.ts";
import type { Synth } from "./kit.ts";
import { gives } from "./wings.ts";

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

/** A blow: what it is made of lifted out of the low end that they all share. */
const blow = (ms: number, level: number, variants: number, draw: (s: Synth) => void): AudioSound => fx("effects", ms, level, variants, draw, 7);

/** How long a heavy blow is heard to come before it lands, in ms. */
export const COMING = 300;

export const BLOWS = {
  // The first ten cards: a beam of light, a tap of glass where it lands.
  "blow.first": blow(420, -1, 3, (s) => {
    s.burst({ at: 0, dur: 0.09, type: "bandpass", freq: s.vary(1900, 0.08), to: 700, q: 0.8, attack: 0.002, peak: 0.8 });
    thud(s, 0, 128, 0.16, 0.6);
    glass(s, 0.004, s.vary(880, 0.02), 0.26, 0.24);
  }),
  // The wick: a gout of flame.
  "blow.wick": blow(520, 0, 3, (s) => {
    flame(s, 0, 0.46, 118, 0.8);
    s.burst({ at: 0, dur: 0.3, type: "bandpass", freq: 420, to: 1150, q: 0.7, attack: 0.035, peak: 0.95 });
    thud(s, 0.012, 112, 0.16, 0.4);
    embers(s, 0.03, 0.26, 9, 0.5);
  }),
  // The harbour wall: water with stone behind it.
  "blow.wall": blow(620, 0, 3, (s) => {
    knock(s, 0, 236, 0.13, 0.9);
    thud(s, 0, 88, 0.24, 0.6);
    slosh(s, 0.015, 0.5, 1050, 340, 0.95, 5);
  }),
  // The ash: embers crushed.
  "blow.ash": blow(540, 0, 3, (s) => {
    s.burst({ at: 0, dur: 0.16, type: "bandpass", freq: 780, to: 330, q: 0.6, attack: 0.002, peak: 1 });
    embers(s, 0, 0.42, 30, 1);
    thud(s, 0, 100, 0.18, 0.42);
  }),
  // The brine: a hook drawn through, wet.
  "blow.brine": blow(480, -1, 3, (s) => {
    s.burst({ at: 0, dur: 0.11, type: "bandpass", freq: s.vary(2600, 0.07), to: 850, q: 1.6, attack: 0.012, peak: 0.6 });
    slosh(s, 0.05, 0.28, 1300, 420, 0.5, 5);
    thud(s, 0.045, 135, 0.13, 0.45);
  }),
  // The tide: it gathers, then lands.
  "blow.tide": blow(760, 0, 3, (s) => {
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
  "blow.stray": blow(300, -3, 3, (s) => {
    thud(s, 0, 132, 0.14, 0.7);
    s.burst({ at: 0, dur: 0.1, type: "bandpass", freq: 640, q: 0.6, attack: 0.002, peak: 1.4 });
  }),

  // How hard: laid under the blow (cues.ts `FELT`). None goes where a laptop cannot follow: the heaviest starts at 82 Hz.
  "weight.1": blow(380, -3, 2, (s) => {
    thud(s, 0, 84, 0.28);
    s.burst({ at: 0, dur: 0.14, type: "bandpass", freq: 620, q: 0.6, attack: 0.002, peak: 2.4 });
  }),
  "weight.2": blow(900, -1, 2, (s) =>
    room(s, 0.9, 1200, -7, (d) => {
      thud(d, 0, 104, 0.42);
      d.burst({ at: 0, dur: 0.26, type: "bandpass", freq: 620, to: 320, q: 0.6, attack: 0.002, peak: 2.6 });
    }),
  ),
  "weight.3": blow(2000, 0, 2, (s) =>
    room(s, 1.8, 1100, -5, (d) => {
      thud(d, 0, 112, 0.6, 0.8);
      thud(d, 0.02, 82, 0.8, 0.7);
      d.burst({ at: 0, dur: 0.6, type: "bandpass", freq: 760, to: 300, q: 0.6, attack: 0.003, peak: 3.2 });
      slosh(d, 0.1, 1.3, 850, 260, 0.5, 8);
    }),
  ),
  // A heavy one is heard to come: air drawn in, thinner and faster, and cut off by the blow.
  "blow.comes": blow(320, -5, 2, (s) => {
    s.burst({ at: 0, dur: 0.3, type: "bandpass", freq: 210, to: 1500, q: 0.8, attack: 0.285, peak: 1.5 });
    s.burst({ at: 0.1, dur: 0.2, type: "bandpass", freq: 900, to: 3000, q: 1.1, attack: 0.19, peak: 0.55 });
    s.tone({ type: "sine", freq: 64, to: 150, at: 0.02, dur: 0.28, attack: 0.24, peak: 0.3 });
  }),
  // And after it the sea it threw up comes down again, and the ground of it rolls away.
  "blow.falls": blow(2300, -8, 2, (s) =>
    room(s, 1.5, 1300, -7, (d) => {
      d.burst({ at: 0, dur: 1.5, type: "lowpass", freq: 260, to: 70, q: 0.7, attack: 0.05, peak: 0.9 });
      slosh(d, 0.12, 1.1, 1500, 300, 0.8, 7);
      slosh(d, 0.42, 1.2, 900, 220, 0.55, 5);
      for (let i = 0; i < 9; i++) bubble(d, 0.35 + i * d.between(0.06, 0.13), d.between(320, 1000), 0.12 * 0.9 ** i);
    }),
  ),
  // A foe's Block takes it.
  "blow.held": blow(260, -2, 3, (s) => {
    knock(s, 0, 520, 0.1);
    s.burst({ at: 0, dur: 0.07, type: "bandpass", freq: 1900, to: 1200, q: 0.8, attack: 0.001, peak: 1.2 });
  }),

  // On you. The lantern swings on its ring; the harder it is, the lower it goes and the longer you hear it.
  "hurt.1": blow(420, -1, 3, (s) => {
    thud(s, 0, 105, 0.22);
    s.burst({ at: 0, dur: 0.13, type: "bandpass", freq: 480, q: 0.6, attack: 0.001, peak: 1.8 });
    glass(s, 0.03, s.vary(610, 0.03), 0.2, 0.16);
  }),
  "hurt.2": blow(900, 0, 2, (s) =>
    room(s, 0.8, 1000, -8, (d) => {
      thud(d, 0, 98, 0.4);
      d.burst({ at: 0, dur: 0.2, type: "lowpass", freq: 620, to: 220, q: 0.7, attack: 0.001, peak: 0.7 });
      d.burst({ at: 0, dur: 0.24, type: "bandpass", freq: 460, to: 320, q: 0.6, attack: 0.001, peak: 2.2 });
      for (const [at, f] of [[0.05, 520], [0.13, 640], [0.24, 500]] as const) glass(d, at, d.vary(f, 0.03), 0.14, 0.11);
    }),
  ),
  "hurt.3": blow(2200, 0, 2, (s) =>
    room(s, 1.7, 900, -5, (d) => {
      thud(d, 0, 84, 0.8, 1);
      thud(d, 0.03, 122, 0.4, 0.6);
      d.burst({ at: 0, dur: 0.45, type: "lowpass", freq: 640, to: 130, q: 0.7, attack: 0.001, peak: 0.7 });
      d.burst({ at: 0, dur: 0.5, type: "bandpass", freq: 450, to: 280, q: 0.6, attack: 0.001, peak: 3 });
      d.burst({ at: 0, dur: 0.16, type: "bandpass", freq: 1250, to: 600, q: 0.7, attack: 0.001, peak: 1.6 });
      for (const [at, f] of [[0.06, 470], [0.16, 610], [0.3, 440], [0.52, 520]] as const) glass(d, at, d.vary(f, 0.03), 0.18, 0.1);
      warmth(d, 0.05, hz("D2"), 0.03, 1.5, 0.4);
    }),
  ),
  // A third of all you have, at one blow: the hull of the sea itself, under everything else, and the lantern swinging on its ring after it.
  "hurt.4": blow(3000, 1, 2, (s) =>
    room(s, 2.4, 700, -4, (d) => {
      thud(d, 0, 54, 1.5, 1.2);
      thud(d, 0.02, 81, 0.9, 0.9);
      thud(d, 0.05, 122, 0.4, 0.5);
      d.burst({ at: 0, dur: 0.12, type: "bandpass", freq: 1500, to: 500, q: 0.6, attack: 0.001, peak: 2 });
      d.burst({ at: 0, dur: 0.6, type: "bandpass", freq: 430, to: 210, q: 0.6, attack: 0.001, peak: 3.2 });
      d.burst({ at: 0.03, dur: 1.5, type: "lowpass", freq: 520, to: 90, q: 0.7, attack: 0.02, peak: 0.8 });
      slosh(d, 0.35, 1.5, 620, 190, 0.45, 9);
      // The lantern, on its ring: once for each swing, and each one less (quake.ts `swing`).
      for (const [at, f, peak] of [[0.16, 440, 0.18], [0.5, 560, 0.14], [0.83, 420, 0.1], [1.16, 540, 0.07], [1.49, 430, 0.045]] as const) glass(d, at, d.vary(f, 0.02), 0.2, peak);
      warmth(d, 0.05, hz("A1"), 0.04, 2.2, 0.5);
    }),
  ),
  // And what comes before it: the water drawn back from under you, and nothing else.
  "hurt.hush": blow(210, -13, 1, (s) => {
    s.burst({ at: 0, dur: 0.2, type: "bandpass", freq: 260, to: 900, q: 0.5, attack: 0.19, peak: 1.2 });
  }),
  // Your Block takes all of it: the blow sinks into silk drawn tight, and the silk hums.
  "hurt.held": blow(620, -2, 3, (s) => {
    thud(s, 0, 150, 0.12, 0.8);
    s.burst({ at: 0, dur: 0.07, type: "bandpass", freq: 1500, to: 500, q: 0.7, attack: 0.004, peak: 1.1 });
    for (const [f, peak] of [[196, 0.62], [294, 0.4], [441, 0.2]] as const) warmth(s, 0.02, s.vary(f, 0.01), 0.02, 0.52, peak, 23);
    glass(s, 0.02, s.vary(1175, 0.02), 0.3, 0.12);
  }),
  // It takes a part of it and gives way: a long rip, high to low, its threads going one after another.
  "hurt.torn": blow(420, -1, 3, (s) => {
    knock(s, 0, 260, 0.05, 0.6);
    s.burst({ at: 0, dur: 0.26, type: "bandpass", freq: 3400, to: 900, q: 0.8, attack: 0.006, peak: 1.5 });
    s.grains({ at: 0, span: 0.3, count: 34, dur: [0.002, 0.007], freq: [1500, 5200], q: 1.4, db: [-9, 1] });
    for (const [at, f] of [[0.03, 880], [0.09, 740], [0.16, 587]] as const) glass(s, at, s.vary(f, 0.03), 0.12, 0.22);
  }),
  // Little health left: Pip's wings beat and will not hold it, under the blow that took them there (wings.ts goes on from here).
  "hurt.low": fx("effects", 1500, -3, 1, (s) => gives(s, 0, 860), 4),

  // Block: silk drawn up round you, and it closes. It comes in where a blow held off hits. A taller wall is a lower one.
  block: fx("effects", 420, -5, 3, (s) => {
    paper(s, 0, 0.22, 700, 2600, 1.5);
    paper(s, 0.07, 0.2, 1100, 3400, 0.7);
    warmth(s, 0.05, 294, 0.09, 0.32, 0.42);
    warmth(s, 0.09, 440, 0.09, 0.28, 0.26);
  }),
  heal: fx("effects", 1100, -7, 2, (s) =>
    room(s, 1, 2200, -9, (d) => {
      warmth(d, 0, hz("D4"), 0.12, 0.9, 0.5);
      warmth(d, 0.12, hz("A4"), 0.14, 0.85, 0.3);
      glass(d, 0.12, hz("D5"), 0.7, 0.2);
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
  hush: fx("effects", 1100, -8, 2, (s) =>
    room(s, 1.1, 1500, -6, (d) => {
      d.burst({ at: 0, dur: 0.7, type: "bandpass", freq: 1900, to: 420, q: 0.7, attack: 0.2, peak: 0.4 });
      bell(d, 0.05, hz("A3"), 0.9, 0.3, 4);
    }),
  ),
  // A foe gone: the sea takes it.
  // A lamp taken into a small room, and the door shut after it: what the Nautilus has learned.
  "foe.learns": fx("effects", 620, -12, 2, (s) =>
    room(s, 0.6, 1700, -7, (d) => {
      lampglass(d, 0.01, hz("D5"), 0.42, 0.55);
      warmth(d, 0, hz("D4"), 0.05, 0.4, 0.45);
      d.burst({ at: 0, dur: 0.03, type: "bandpass", freq: 620, q: 1.4, attack: 0.002, peak: 0.5 });
    }),
  ),
  // Fog closing: the air goes soft, and a bell a long way into it.
  "foe.fog": fx("effects", 1200, -13, 2, (s) =>
    room(s, 1.2, 900, -6, (d) => {
      d.burst({ at: 0, dur: 0.75, type: "bandpass", freq: 760, to: 300, q: 0.6, attack: 0.26, peak: 1.2 });
      bell(d, 0.12, hz("A3"), 0.8, 0.34, 5);
    }),
  ),
  "foe.falls": blow(1500, -2, 2, (s) =>
    room(s, 1.1, 1100, -8, (d) => {
      thud(d, 0, 82, 0.35, 0.8);
      slosh(d, 0.02, 0.8, 1100, 260, 0.75, 6);
      for (let i = 0; i < 9; i++) bubble(d, 0.35 + i * d.between(0.05, 0.1), d.between(300, 900) * (1 - i * 0.05), 0.16 * 0.9 ** i);
    }),
  ),
  "keeper.falls": blow(3000, 0, 1, (s) =>
    room(s, 2.4, 1000, -5, (d) => {
      thud(d, 0, 78, 1.0, 1);
      thud(d, 0.34, 96, 0.6, 0.6);
      bell(d, 0, hz("D3"), 2.4, 0.35, 3);
      slosh(d, 0.05, 1.9, 1100, 190, 0.75, 10);
      for (let i = 0; i < 14; i++) bubble(d, 0.8 + i * d.between(0.07, 0.12), d.between(220, 800), 0.1);
    }),
  ),
} satisfies Record<string, AudioSound>;
