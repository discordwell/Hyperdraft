/**
 * What the house sounds like: iron doors, curtain cloth, matches, the water in the drain and the strip lights. All of it is drawn by
 * the synth, nothing is taken from anywhere; what things are made of comes from `audio/stuff.ts`, which has it from the
 * roguelikes' yard. Nothing here is funny: the jokes are the people's, never the monsters'.
 */
import type { Cue, Moment, Palette, Rung, Voice } from '../../audio';
import { MODES, bubble, chain, creak, drone, embers, flame, glass, knock, paper, scrape, slap, splash, struck, thud } from '../../audio/stuff';
import type { Synth } from '../../audio/synth';
import { outOf, sentOf } from './sent-ways';
import { LIE_MS } from './tempo';
import { known, sideOf, type Scp } from './types';

const v = (ms: number, level: Rung, draw: (s: Synth) => void, variants: 1 | 2 | 3 = 3): Voice => ({ ms, level, variants, draw });

/** Iron struck: a knock, the plate of it, and how long it rings. */
function iron(s: Synth, at: number, f: number, ring: number, peak = 1): void {
  struck(s, { at, f, ring, peak: 0.7 * peak, modes: MODES.casting, dull: 1.15 });
  struck(s, { at, f: f * 1.47, ring: ring * 0.6, peak: 0.35 * peak, modes: MODES.casting, dull: 1.3 });
  knock(s, at, 1500, 0.8 * peak, 0.016);
}
/** A bolt goes home: two small hard sounds. */
function bolt(s: Synth, at: number, f: number, peak = 1): void {
  struck(s, { at, f, ring: 0.09, peak: 0.6 * peak, modes: MODES.bar, dull: 1 });
  knock(s, at, 2300, 0.8 * peak, 0.008);
  struck(s, { at: at + 0.045, f: f * 0.72, ring: 0.14, peak: 0.8 * peak, modes: MODES.bar, dull: 1.1 });
  knock(s, at + 0.045, 1500, peak, 0.012);
}
/** Heavy cloth on its rail: the rings run, the folds follow. */
function curtain(s: Synth, at: number, dur: number, peak = 1): void {
  s.burst({ at, dur, type: 'bandpass', freq: 900, to: 420, q: 0.6, attack: dur * 0.3, peak: 0.9 * peak });
  for (let i = 0; i < 6; i++) struck(s, { at: at + (dur * 0.75 * (i + s.between(0, 0.5))) / 6, f: s.between(1900, 2700), ring: 0.05, peak: 0.12 * peak, modes: MODES.steel, dull: 0.9 });
}
/** The starter of a strip light, and the tube that takes. */
function tube(s: Synth, at: number, peak = 1): void {
  glass(s, at, s.vary(1480, 0.03), 0.09, 0.5 * peak);
  knock(s, at + 0.004, 3200, 0.5 * peak, 0.006);
  s.chain(s.osc('triangle', 240, at + 0.03, 0.34), s.filter('lowpass', 1300), s.env(at + 0.03, 0.02, 0.32, 0.22 * peak));
  s.burst({ at: at + 0.03, dur: 0.26, type: 'bandpass', freq: 960, q: 5, attack: 0.02, peak: 0.5 * peak });
}
/** A switch as large as a hand. */
function lever(s: Synth, at: number, f: number, peak = 1): void {
  knock(s, at, 1100, 0.8 * peak, 0.014);
  struck(s, { at, f, ring: 0.12, peak: 0.8 * peak, modes: MODES.bar, dull: 1.2 });
  thud(s, at, 150, 0.08, 0.4 * peak);
}
function shot(s: Synth, at: number, peak = 1): void {
  s.burst({ at, dur: 0.16, type: 'lowpass', freq: s.vary(3800, 0.1), to: 420, q: 0.6, attack: 0.0005, peak: 1.6 * peak });
  knock(s, at, 2100, 1.2 * peak, 0.01);
  thud(s, at, 140, 0.1, 0.7 * peak);
}
function boot(s: Synth, at: number, peak = 1): void {
  thud(s, at, s.vary(150, 0.06), 0.07, 0.5 * peak);
  s.burst({ at: at + 0.004, dur: 0.07, type: 'bandpass', freq: s.vary(1250, 0.12), to: 700, q: 0.8, attack: 0.006, peak: 0.5 * peak });
}
/** Something large that breathes. */
function breath(s: Synth, at: number, dur: number, f: number, peak = 1): void {
  for (const [part, amp] of [[1, 0.5], [1.03, 0.5], [2.02, 0.34], [3.07, 0.2]] as const) s.chain(s.osc('sawtooth', f * part, at, dur, f * part * 0.8), s.filter('lowpass', 640, 1.2, { to: 240, at, until: at + dur }), s.swell(at, dur * 0.22, dur * 0.2, dur * 0.55, amp * 0.34 * peak));
  s.chain(s.noise(at, dur), s.filter('bandpass', 340, 1.6, { to: 720, at, until: at + dur * 0.6 }), s.swell(at, dur * 0.3, dur * 0.1, dur * 0.55, 0.8 * peak));
}
const cards = (s: Synth, at: number, dur: number, peak = 1) => {
  flame(s, at, dur, 95, peak);
  embers(s, at + dur * 0.15, dur * 0.8, 16, 0.8 * peak);
};

const voices: Record<string, Voice> = {
  // ---- the frame's own moments, in this house
  press: v(110, 'press', (s) => lever(s, 0, s.vary(520, 0.03), 0.7)),
  aim: v(170, 'press', (s) => s.burst({ at: 0, dur: 0.14, type: 'bandpass', freq: s.vary(760, 0.1), to: 1150, q: 0.8, attack: 0.03 })), // a curtain that stirs
  refuse: v(260, 'drawn', (s) => { // a handle that does not turn
    for (const [at, amp] of [[0, 1], [0.075, 0.6], [0.13, 0.8]]) {
      struck(s, { at, f: s.vary(340, 0.04), ring: 0.06, peak: amp, modes: MODES.casting, dull: 1.2 });
      knock(s, at, 1700, 0.6 * amp, 0.008);
    }
  }, 2),
  begin: v(1500, 'great', (s) => { // the main switch, and the lights come on one after the other
    lever(s, 0, 260);
    for (const [at, amp] of [[0.12, 0.6], [0.26, 0.5], [0.33, 0.8], [0.5, 1]]) tube(s, at, amp);
    s.chain(s.osc('sawtooth', 120, 0.3, 1.15), s.filter('bandpass', 480, 0.7), s.swell(0.3, 0.3, 0.2, 0.6, 0.12));
  }, 1),
  turn: v(620, 'yours', (s) => { // your lights
    lever(s, 0, 330, 0.7);
    tube(s, 0.07, 0.7);
    tube(s, 0.17, 1);
  }, 2),
  end: v(420, 'works', (s) => {
    lever(s, 0, 240);
    s.chain(s.osc('sawtooth', 120, 0.02, 0.36, 62), s.filter('lowpass', 900, 0.7, { to: 220, at: 0.02, until: 0.36 }), s.env(0.02, 0.01, 0.34, 0.3));
  }, 2),
  theirs: v(700, 'theirs', (s) => s.hall(0.6, 900, -9, () => { // the same, at the other end of the house
    lever(s, 0, 210, 0.8);
    tube(s, 0.12, 0.5);
  }), 2),
  // The last page, to its picture: the great curtain opens until 0.5 s, and by 0.8 all of it can be read.
  win: v(2700, 'great', (s) => s.hall(1, 1600, -11, () => { // the bolt goes back, the light catches and stays on
    curtain(s, 0, 0.52, 0.8);
    bolt(s, 0.5, 420, 0.8);
    tube(s, 0.64, 0.7);
    thud(s, 0.84, 88, 0.32, 0.8);
    iron(s, 0.84, 196, 1.1, 0.9);
    for (const [f, amp] of [[196, 0.5], [294, 0.42], [392, 0.3], [494, 0.2]]) s.chain(s.osc('triangle', f, 0.78, 1.8), s.swell(0.78, 0.3, 0.4, 1, 0.3 * amp));
  }), 1),
  loss: v(2700, 'great', (s) => s.hall(1, 900, -10, () => { // the lamps behind it go out, one after the other, and the water is left
    curtain(s, 0, 0.52, 0.8);
    for (const [at, f] of [[0.52, 300], [0.78, 260], [1.04, 215]]) lever(s, at, f, 0.8);
    s.chain(s.osc('sawtooth', 120, 0.52, 1.2, 38), s.filter('lowpass', 1100, 0.8, { to: 150, at: 0.52, until: 1.7 }), s.env(0.52, 0.02, 1.2, 0.4));
    thud(s, 1.3, 80, 0.4, 0.8);
    for (const [at, f] of [[1.75, 1180], [2.12, 940]]) s.tone({ type: 'sine', freq: f, to: f * 1.5, at, dur: 0.09, attack: 0.003, peak: 0.24 });
  }), 1),

  // ---- matches and lamps, money, what is laid
  strike: v(460, 'works', (s) => {
    scrape(s, 0, 0.09, 2600, 3600, 0.5);
    s.burst({ at: 0.07, dur: 0.12, type: 'bandpass', freq: 1500, to: 3200, q: 0.6, attack: 0.012, peak: 1.2 });
    flame(s, 0.08, 0.34, 190, 0.6);
    embers(s, 0.09, 0.2, 7, 0.6);
  }),
  snuff: v(280, 'way', (s) => s.burst({ at: 0, dur: 0.22, type: 'bandpass', freq: 2600, to: 900, q: 0.6, attack: 0.012 })),
  lamp: v(420, 'drawn', (s) => tube(s, 0, 0.9)),
  'lamp-set': v(420, 'works', (s) => {
    lever(s, 0, 300, 0.8);
    for (const f of [180, 361]) s.chain(s.osc('triangle', f, 0, 0.4), s.env(0.01, 0.05, 0.36, 0.2));
  }),
  coin: v(250, 'works', (s) => {
    for (let i = 0; i < 3; i++) {
      const at = [0, 0.055, 0.1][i] * s.between(0.8, 1.2);
      struck(s, { at, f: s.between(2100, 2900), ring: 0.16 - i * 0.03, peak: 0.8 - i * 0.2, modes: MODES.steel, dull: 1 });
      knock(s, at, 3600, 0.4, 0.005);
    }
    slap(s, 0.02, 180, 0.4);
  }),
  // a card goes out of the hand, and touches concrete; what it is, is heard then too (`useLandings`)
  play: v(150, 'way', (s) => paper(s, 0, 0.12, 1500, 2900)),
  down: v(240, 'played', (s) => {
    slap(s, 0, 160, 0.7);
    thud(s, 0, 138, 0.12, 0.6);
    knock(s, 0, 900, 0.6, 0.02);
  }),
  dealt: v(190, 'drawn', (s) => { // one of the first hand, on the desk under the lamp
    paper(s, 0, 0.07, 2400, 1000, 0.7);
    slap(s, 0.05, 165, 0.6);
  }),
  curtain: v(520, 'played', (s) => curtain(s, 0, 0.44)),
  stirs: v(620, 'works', (s) => { // a breath behind the cloth, in and out: for the guards alone
    breath(s, 0, 0.5, 74);
    s.burst({ at: 0.04, dur: 0.16, type: 'bandpass', freq: 700, to: 380, q: 0.7, attack: 0.06, peak: 0.35 });
    s.burst({ at: 0.2, dur: 0.18, type: 'bandpass', freq: 640, to: 330, q: 0.7, attack: 0.07, peak: 0.4 });
  }),
  tossed: v(380, 'played', (s) => { // a card one may not keep: crushed in the hand, and into the iron basket
    paper(s, 0, 0.1, 3100, 1500, 0.9);
    s.grains({ at: 0, span: 0.13, count: 14, dur: [0.002, 0.007], freq: [1800, 5200], q: 1.6, db: [-14, -5], accel: 0.9 });
    struck(s, { at: 0.17, f: 520, ring: 0.13, peak: 0.45, modes: MODES.casting, dull: 1.4 });
    slap(s, 0.17, 190, 0.45);
  }),
  propped: v(330, 'works', (s) => { // cardboard, set down on its foot: it rocks once
    for (const [at, n] of [[0, 0.8], [0.12, 0.5], [0.21, 0.28]]) {
      slap(s, at, 235, 0.5 * n);
      knock(s, at, 620, 0.7 * n, 0.016);
    }
  }),
  'door-set': v(430, 'shown', (s) => {
    thud(s, 0, 112, 0.2, 1.2);
    iron(s, 0, 270, 0.34, 0.8);
    bolt(s, 0.11, 480, 0.35);
  }, 2),
  splash: v(560, 'shown', (s) => {
    thud(s, 0, 118, 0.16, 0.7); // somebody, with their whole weight
    splash(s, 0, 0.34, 1500, 420);
    boot(s, 0.02, 0.6);
    splash(s, 0.2, 0.26, 1100, 460, 0.5, 2);
  }),
  heat: v(480, 'works', (s) => { // the lamps behind the curtain take; heard more often than anything here
    flame(s, 0, 0.36, s.vary(105, 0.06));
    const f = s.vary(220, 0.04);
    for (const x of [f, f * 1.51]) s.chain(s.osc('triangle', x, 0.03, 0.42, x * 1.26), s.swell(0.03, 0.1, 0.05, 0.24, 0.16));
  }),
  fuse: v(620, 'way', (s) => { // it runs along the floor to where the lamps are
    s.chain(s.noise(0, 0.6), s.filter('bandpass', 420, 1.2, { to: 1700, at: 0, until: 0.4 }), s.swell(0, 0.3, 0.06, 0.22, 1));
    embers(s, 0, 0.42, 14, 0.8);
  }),
  wades: v(620, 'stirs', (s) => { // somebody shifts their feet in the water
    splash(s, 0, 0.36, 820, 360, 0.5, 1);
    splash(s, 0.24, 0.2, 640, 380, 0.25, 1);
  }),
  desk: v(480, 'stirs', (s) => { // the guards' desk goes down, and comes up again
    s.burst({ at: 0, dur: 0.28, type: 'lowpass', freq: 460, to: 210, q: 0.7, attack: 0.06, peak: 0.8 });
    thud(s, 0.24, 98, 0.1, 0.5);
  }),
  confers: v(560, 'stirs', (s) => { // cards that are gone through, behind a window
    for (const [i, at] of [0, 0.1, 0.19, 0.27, 0.34].entries()) paper(s, at + s.between(0, 0.015), 0.07, 1500 + 160 * i, 2700 + 200 * i);
  }),
  wreck: v(1000, 'kills', (s) => s.hall(0.6, 1400, -12, () => {
    creak(s, 0, 0.24, 90, 3);
    for (const [i, ms] of LIE_MS.entries()) { // one half, and the other
      thud(s, ms / 1000, 92 + 14 * i, 0.3 - 0.08 * i);
      iron(s, ms / 1000, 205 + 45 * i, 0.6 - 0.15 * i, 1 - 0.4 * i);
    }
  }), 2),
  lost: v(360, 'kills', (s) => {
    s.burst({ at: 0, dur: 0.16, type: 'bandpass', freq: 1500, to: 500, q: 0.7, attack: 0.05, peak: 0.7 });
    thud(s, 0.12, 120, 0.2);
    slap(s, 0.12, 140, 0.5);
  }, 2),

  // ---- in the corridor
  steps: v(560, 'works', (s) => {
    for (const at of [0, 0.17, 0.33]) boot(s, at && at + s.between(0, 0.02), s.between(0.7, 1));
    splash(s, 0.02, 0.2, 1500, 700, 0.3, 1);
  }),
  rungs: v(420, 'works', (s) => { // up an iron ladder
    for (const [i, at] of [0, 0.1, 0.21].entries()) {
      struck(s, { at: at + s.between(0, 0.012), f: s.vary(410 + 46 * i, 0.03), ring: 0.09, peak: 0.8 - i * 0.12, modes: MODES.bar, dull: 0.7 });
      boot(s, at, 0.35);
    }
  }, 3),
  rung: v(200, 'drawn', (s) => { // one of them, while the guards are asked
    struck(s, { at: 0, f: s.vary(440, 0.07), ring: 0.09, peak: 0.8, modes: MODES.bar, dull: 0.7 });
    boot(s, 0.01, 0.4);
  }),
  listens: v(900, 'stirs', (s) => s.hall(0.7, 1500, -10, () => { // a hand on iron, and a drop falls below them
    struck(s, { at: 0, f: s.vary(640, 0.08), peak: 0.3, ring: 0.09, dull: 0.5 });
    bubble(s, s.between(0.3, 0.5), s.between(700, 1150), 0.5);
  })),
  step: v(170, 'way', (s) => boot(s, 0, 0.9)),
  tries: v(260, 'works', (s) => { // it is shaken, and holds
    for (const [at, amp] of [[0, 1], [0.07, 0.6], [0.125, 0.8]]) {
      struck(s, { at, f: s.vary(300, 0.05), ring: 0.07, peak: amp, modes: MODES.casting, dull: 1.2 });
      knock(s, at, 1500, 0.5 * amp, 0.009);
    }
  }),
  out: v(300, 'works', (s) => { // a lamp goes, and what hummed in it
    lever(s, 0, s.vary(280, 0.05), 0.8);
    s.chain(s.osc('sawtooth', 120, 0.02, 0.24, 48), s.filter('lowpass', 900, 0.7, { to: 200, at: 0.02, until: 0.24 }), s.env(0.02, 0.01, 0.22, 0.25));
  }, 2),
  lever: v(240, 'drawn', (s) => { // a hand on it, above them
    lever(s, 0, s.vary(300, 0.05), 0.7);
    creak(s, 0.03, 0.14, 130, 0.35);
  }),
  away: v(900, 'works', (s) => {
    for (let i = 0; i < 4; i++) boot(s, i && i * 0.19 + s.between(0, 0.02), 0.95 - i * 0.22);
  }, 2),
  'slam-door': v(1000, 'great', (s) => s.hall(1, 1500, -11, () => {
    thud(s, 0, 74, 0.42, 1.2);
    iron(s, 0, 172, 0.85, 1.1);
    s.burst({ at: 0, dur: 0.1, type: 'bandpass', freq: 1100, to: 420, q: 0.6, attack: 0.0006, peak: 1.5 });
    bolt(s, 0.13, 430, 0.5);
  }), 2),
  pry: v(400, 'works', (s) => {
    creak(s, 0, 0.3, 120);
    scrape(s, 0, 0.14, 1100, 1700, 0.35);
  }),
  breaks: v(860, 'great', (s) => s.hall(0.8, 1700, -12, () => {
    knock(s, 0, 2700, 1.5, 0.02);
    thud(s, 0, 88, 0.34, 1.2);
    iron(s, 0, 236, 0.5);
    s.burst({ at: 0, dur: 0.16, type: 'bandpass', freq: 1500, to: 500, q: 0.6, attack: 0.0006, peak: 1.6 });
    s.grains({ at: 0.07, span: 0.4, count: 16, dur: [0.004, 0.014], freq: [900, 4200], q: 2, db: [-20, -7], accel: 1.4 });
    chain(s, 0.2, 0.32, 5, 0.4);
  }), 2),
  'falls-in': v(1100, 'blow', (s) => s.hall(0.8, 1200, -10, () => {
    thud(s, 0, 100, 0.26);
    iron(s, 0, 158, 0.7);
    iron(s, 0.16, 182, 0.35, 0.35);
  }), 2),
  dial: v(700, 'way', (s) => {
    for (let i = 0; i < 9; i++) struck(s, { at: i * 0.0689, f: s.vary(1700, 0.04), ring: 0.025, peak: i % 3 ? 0.5 : 0.8, modes: MODES.bar, dull: 1 });
  }),
  bolt: v(170, 'works', (s) => bolt(s, 0, s.vary(430, 0.05), 0.9)), // one of a gate's, shot back or home
  padlock: v(420, 'works', (s) => { // it springs, and lies on the stone
    s.burst({ at: 0, dur: 0.02, type: 'bandpass', freq: 3400, q: 3, attack: 0.001, peak: 0.5 });
    bolt(s, 0.23, 900, 0.5);
  }),
  wheel: v(700, 'works', (s) => { // the wheel of a vault spins on its ratchet, and its bolts come out of the wall
    for (let i = 0; i < 8; i++) struck(s, { at: 0.02 + 0.3 * (i / 8) ** 0.85, f: s.vary(620 + 26 * i, 0.03), ring: 0.05, peak: i % 2 ? 0.35 : 0.6, modes: MODES.bar, dull: 1 });
    s.burst({ at: 0, dur: 0.34, type: 'bandpass', freq: 380, to: 760, q: 1.6, attack: 0.1, peak: 0.6 });
    thud(s, 0.25, 92, 0.2, 0.9);
    iron(s, 0.25, 196, 0.35, 0.6);
  }),
  ribbon: v(620, 'works', (s) => { // it tears at the knot, and the lead lies on the floor
    s.burst({ at: 0, dur: 0.11, type: 'bandpass', freq: 1700, to: 4200, q: 0.8, attack: 0.012, peak: 0.8 });
    s.grains({ at: 0, span: 0.12, count: 20, dur: [0.002, 0.008], freq: [1200, 5200], q: 1.6, db: [-12, -2], accel: 0.8 });
    s.burst({ at: 0.1, dur: 0.2, type: 'bandpass', freq: 900, to: 380, q: 0.7, attack: 0.05, peak: 0.4 });
    thud(s, 0.245, 210, 0.07, 0.8);
    struck(s, { at: 0.245, f: 410, ring: 0.05, peak: 0.6, modes: MODES.bar, dull: 1.4 });
  }),
  'doors-within': v(620, 'works', (s) => { // five latches, each of a larger door, and their hinges
    for (let i = 0; i < 5; i++) {
      const at = i * 0.036;
      knock(s, at, 2500 - 380 * i, 0.35 + 0.13 * i, 0.012);
      thud(s, at + 0.012, 330 - 46 * i, 0.05, 0.25 + 0.11 * i);
    }
    creak(s, 0.05, 0.34, 150, 0.8);
  }),
  grille: v(760, 'works', (s) => { // its latch, and then all its joints fold up
    bolt(s, 0.09, 760, 0.7);
    chain(s, 0.24, 0.3, 14, 0.75);
    s.burst({ at: 0.22, dur: 0.32, type: 'bandpass', freq: 1900, to: 3300, q: 1.2, attack: 0.12, peak: 0.45 });
    iron(s, 0.53, 420, 0.16, 0.5);
  }),
  shields: v(640, 'works', (s) => { // two lamps go on, and one shield after the other is set aside
    s.burst({ at: 0.03, dur: 0.05, type: 'bandpass', freq: 3100, q: 3, attack: 0.001, peak: 0.4 });
    for (const [i, at] of [0.04, 0.09, 0.13, 0.18].entries()) {
      thud(s, at, 150 - 12 * i, 0.1, 0.6);
      struck(s, { at, f: s.vary(290 - 14 * i, 0.04), ring: 0.09, peak: 0.45, modes: MODES.casting, dull: 1.5 });
    }
    boot(s, 0.26, 0.6);
    boot(s, 0.36, 0.45);
  }),
  linen: v(700, 'works', (s) => { // it slips off, and the padded doors swing
    s.burst({ at: 0, dur: 0.22, type: 'bandpass', freq: 1500, to: 620, q: 0.6, attack: 0.07, peak: 0.5 });
    thud(s, 0.25, 118, 0.18, 0.7);
    creak(s, 0.27, 0.3, 170, 0.6);
  }),
  beams: v(640, 'works', (s) => { // three beams, drawn out one after the other
    for (const at of [0, 0.045, 0.09]) {
      scrape(s, at, 0.16, 520 + 900 * at, 340, 0.5);
      thud(s, at + 0.02, 170 - 500 * at, 0.09, 0.7);
      knock(s, at + 0.17, 780, 0.5, 0.02);
    }
  }),
  clockwork: v(900, 'works', (s) => { // its wheels run, and it rolls away
    for (let i = 0; i < 18; i++) struck(s, { at: 0.01 + 0.62 * (i / 18) ** 0.8, f: s.vary(i % 3 ? 2300 : 1750, 0.03), ring: 0.03, peak: i % 3 ? 0.22 : 0.42, modes: MODES.bar, dull: 1 });
    s.burst({ at: 0.25, dur: 0.44, type: 'bandpass', freq: 190, to: 340, q: 1.1, attack: 0.14, peak: 1 });
    thud(s, 0.68, 96, 0.16, 0.7);
  }),
  sings: v(760, 'works', (s) => { // sixteen old tubes, each with a note of its own
    for (const [i, f] of [392, 466, 587, 698].entries()) s.chain(s.osc('triangle', f, 0.05 * i, 0.5 - 0.05 * i), s.filter('bandpass', f * 2, 1.2), s.swell(0.05 * i, 0.06, 0.24, 0.16, 0.2));
    s.burst({ at: 0, dur: 0.04, type: 'highpass', freq: 5200, q: 0.7, attack: 0.001, peak: 0.35 });
    s.tone({ type: 'sine', freq: 5200, to: 900, at: 0.42, dur: 0.12, attack: 0.004, peak: 0.12 });
  }),
  'screens-off': v(420, 'works', (s) => {
    for (const at of [0, 0.05, 0.11]) {
      s.tone({ type: 'sine', freq: 4300 - 9000 * at, to: 700, at, dur: 0.1, attack: 0.003, peak: 0.16 });
      s.burst({ at: at + 0.05, dur: 0.02, type: 'bandpass', freq: 1900, q: 1.6, attack: 0.001, peak: 0.5 });
    }
  }),
  'slit-lid': v(520, 'works', (s) => { // a lid of zinc, up on its hinges and against the stone
    creak(s, 0, 0.2, 210, 0.9);
    iron(s, 0.22, 330, 0.22, 0.8);
  }),
  sags: v(560, 'works', (s) => {
    creak(s, 0, 0.2, 140, 1);
    iron(s, 0.19, 262, 0.3, 0.7);
    chain(s, 0.22, 0.2, 4, 0.35);
  }),
  blade: v(700, 'works', (s) => { // down its rails, through the paper, and into the floor
    s.burst({ at: 0.06, dur: 0.17, type: 'bandpass', freq: 2100, to: 5200, q: 2.4, attack: 0.12, peak: 0.6 });
    s.burst({ at: 0.15, dur: 0.1, type: 'highpass', freq: 2600, q: 0.7, attack: 0.004, peak: 0.9 });
    thud(s, 0.25, 88, 0.2, 1);
    iron(s, 0.25, 540, 0.45, 0.6);
  }),
  latch: v(900, 'shown', (s) => { // it gives, and the halves roll away on their rail
    bolt(s, 0, 460);
    s.burst({ at: 0.17, dur: 0.42, type: 'bandpass', freq: 260, to: 520, q: 0.8, attack: 0.16, peak: 1.1 });
    s.grains({ at: 0.18, span: 0.4, count: 15, dur: [0.006, 0.016], freq: [420, 1300], q: 2.5, db: [-15, -7] });
    thud(s, 0.6, 130, 0.12, 0.6);
    iron(s, 0.6, 240, 0.2, 0.4);
  }, 2),
  shots: v(1100, 'blow', (s) => s.hall(0.7, 2200, -10, () => {
    for (const at of [0, 0.13, 0.26]) shot(s, at, s.between(0.85, 1));
  }), 2),
  klaxon: v(900, 'light', (s) => s.hall(0.5, 1800, -12, () => {
    for (const at of [0, 0.36]) for (const f of [311, 415]) s.chain(s.osc('sawtooth', f, at, 0.26), s.filter('bandpass', 1100, 0.7), s.swell(at, 0.02, 0.18, 0.06, 0.4));
  }), 1),
  hush: v(700, 'works', (s) => { // she looks through it
    s.burst({ at: 0, dur: 0.6, type: 'bandpass', freq: 420, to: 1900, q: 2.2, attack: 0.3 });
    s.brushed(587, 0.05, 0.5, 0.2);
  }, 1),
  pass: v(420, 'drawn', (s) => { // the reader thinks about it
    for (const [at, f] of [[0, 988], [0.2, 1318]]) s.chain(s.osc('square', f, at, 0.08), s.filter('lowpass', 2400), s.swell(at, 0.004, 0.06, 0.014, 0.4));
  }, 1),
  rite: v(900, 'shown', (s) => {
    s.chain(s.noise(0, 0.5), s.filter('bandpass', 300, 1.2, { to: 1500, at: 0, until: 0.44 }), s.swell(0, 0.42, 0.01, 0.05, 1));
    cards(s, 0.42, 0.42);
  }, 1),
  body: v(320, 'kills', (s) => {
    thud(s, 0, 106, 0.24);
    slap(s, 0, 120, 0.6);
    boot(s, 0.12, 0.4);
  }, 1),

  // ---- the curtain, and what was behind it
  rush: v(420, 'way', (s) => curtain(s, 0, 0.36, 1.2)),
  tear: v(620, 'great', (s) => {
    s.burst({ at: 0, dur: 0.34, type: 'bandpass', freq: 1100, to: 3400, q: 0.7, attack: 0.03, peak: 1 });
    s.grains({ at: 0, span: 0.34, count: 46, dur: [0.003, 0.012], freq: [700, 4200], q: 1.4, db: [-9, 1], accel: 0.8 });
    s.burst({ at: 0.24, dur: 0.3, type: 'lowpass', freq: 700, to: 260, q: 0.7, attack: 0.05, peak: 0.9 }); // the two halves fall aside
  }, 2),
  monster: v(1700, 'great', (s) => s.hall(1.1, 800, -9, () => {
    thud(s, 0, 66, 0.5, 0.8);
    breath(s, 0.05, 1.3, 58);
  }), 2),
  trap: v(900, 'great', (s) => s.hall(0.8, 1200, -11, () => { // it was a lie: something in it goes off
    knock(s, 0, 2400, 1.4, 0.02);
    thud(s, 0, 80, 0.4, 1.2);
    struck(s, { at: 0, f: 131, ring: 0.9, peak: 0.9, modes: [1, 1.06, 2.12, 3.18, 4.41], dull: 0.9 });
    s.burst({ at: 0, dur: 0.34, type: 'bandpass', freq: 900, to: 300, q: 0.7, attack: 0.002, peak: 1.3 });
  }), 2),
  nothing: v(1100, 'works', (s) => s.hall(0.9, 1100, -8, () => {
    s.burst({ at: 0, dur: 0.6, type: 'bandpass', freq: 380, to: 240, q: 0.7, attack: 0.12, peak: 0.8 });
    chain(s, 0.12, 0.4, 4, 0.5);
  }), 2),
  taken: v(680, 'prize', (s) => { // it is carried off: the thieves' points
    for (const [at, f, amp] of [[0, 220, 0.7], [0.13, 330, 1]]) struck(s, { at, f, ring: 0.55, peak: amp, modes: [1, 2, 3.01, 4.1], dull: 1.4 });
    thud(s, 0.13, 125, 0.16, 0.7);
  }, 1),
  full: v(1300, 'great', (s) => s.hall(0.6, 1300, -10, () => { // and with it the box is full: the same, lower and larger
    for (const [at, f, amp] of [[0, 110, 1], [0, 165, 0.7], [0.09, 440, 0.6]]) struck(s, { at, f, ring: 1.1, peak: amp, modes: [1, 2, 3.01, 4.1], dull: 1.2 });
    thud(s, 0, 92, 0.3, 1.1);
    knock(s, 0, 1700, 0.8, 0.014);
  }), 1),
  lid: v(1000, 'ends', (s) => s.hall(0.9, 1300, -11, () => { // the lid of the box meets it, and its two hasps
    thud(s, 0, 84, 0.34, 1.2);
    slap(s, 0, 150, 1.1);
    knock(s, 0, 780, 1.5, 0.03);
    s.burst({ at: 0, dur: 0.12, type: 'bandpass', freq: 950, to: 320, q: 0.6, attack: 0.0006, peak: 1.4 });
    bolt(s, 0.1, 520, 0.6);
    bolt(s, 0.19, 470, 0.5);
  }), 1),
  shutters: v(1050, 'ends', (s) => s.hall(0.9, 1500, -11, () => { // two shutters meet and are bolted
    thud(s, 0, 76, 0.4, 1.2);
    iron(s, 0, 148, 0.8, 1.1);
    s.grains({ at: 0.01, span: 0.12, count: 9, dur: [0.004, 0.012], freq: [900, 2600], q: 2, db: [-14, -5] });
    bolt(s, 0.16, 400, 0.8);
    bolt(s, 0.27, 360, 0.8);
  }), 2),
  rams: v(620, 'great', (s) => s.hall(0.7, 1200, -11, () => { // what is behind the shutters throws itself against them
    thud(s, 0, 62, 0.3, 1.3);
    iron(s, 0, 118, 0.42, 0.9);
    s.grains({ at: 0.01, span: 0.18, count: 12, dur: [0.004, 0.012], freq: [500, 1900], q: 2, db: [-16, -6] });
  }), 2),
  barred: v(900, 'prize', (s) => { // the shutters meet and are bolted, and 0.4 s later bars fall before its window
    thud(s, 0, 84, 0.24, 1);
    iron(s, 0, 176, 0.4, 0.8);
    bolt(s, 0.1, 380, 0.7);
    for (const i of [0, 1, 2]) struck(s, { at: 0.53 + 0.02 * i, f: 900 + 170 * i, ring: 0.12, peak: 0.45, modes: MODES.bar, dull: 1.1 });
  }, 2),
  kept: v(280, 'prize', (s) => {
    thud(s, 0, 130, 0.14, 0.8);
    slap(s, 0, 170, 0.6);
    struck(s, { at: 0, f: 300, ring: 0.2, peak: 0.6, modes: MODES.casting, dull: 1.3 });
  }, 2),
  ashes: v(1100, 'works', (s) => cards(s, 0, 0.9), 2),
  doom: v(1700, 'ends', (s) => s.hall(1.1, 900, -10, () => { // no card is left to burn: the skull comes down, and half a second later the fire has all of it
    thud(s, 0, 72, 0.5, 1.2);
    struck(s, { at: 0, f: 98, ring: 1.1, peak: 0.9, modes: [1, 1.06, 2.12, 3.18, 4.4], dull: 1 });
    knock(s, 0, 1400, 1.1, 0.02);
    cards(s, 0.47, 0.8, 1.2);
  }), 1),
  torch: v(320, 'works', (s) => { // a guard's torch is switched on over them
    knock(s, 0, 2300, 0.9, 0.008);
    struck(s, { at: 0, f: s.vary(760, 0.03), ring: 0.07, peak: 0.7, modes: MODES.bar, dull: 1.1 });
    knock(s, 0.035, 1500, 0.6, 0.012);
    s.burst({ at: 0.03, dur: 0.24, type: 'bandpass', freq: 1900, to: 2700, q: 3, attack: 0.03, peak: 0.35 });
  }, 2),
  seized: v(1100, 'kills', (s) => s.hall(0.5, 1300, -13, () => { // hands take hold; the boots lose the floor; they are gone at 0.52, and a door falls to behind them
    thud(s, 0, 122, 0.18);
    s.burst({ at: 0, dur: 0.16, type: 'bandpass', freq: 900, to: 420, q: 0.6, attack: 0.002, peak: 1.5 });
    for (const at of [0.07, 0.15, 0.22]) boot(s, at + s.between(0, 0.015), 0.8);
    s.chain(s.noise(0.1, 0.42), s.filter('bandpass', 380, 0.8, { to: 1500, at: 0.1, until: 0.5 }), s.swell(0.1, 0.3, 0.02, 0.09, 1));
    iron(s, 0.56, 185, 0.4, 0.55);
    bolt(s, 0.66, 430, 0.4);
  }), 2),
  spill: v(900, 'blow', (s) => s.hall(0.5, 1800, -13, () => { // the seam of a full purse, and all that was in it on the floor
    s.burst({ at: 0, dur: 0.1, type: 'bandpass', freq: 1500, to: 3600, q: 0.8, attack: 0.01, peak: 1 });
    thud(s, 0.03, 118, 0.2, 0.8);
    s.grains({ at: 0.05, span: 0.5, count: 26, dur: [0.004, 0.012], freq: [2300, 5200], q: 3, db: [-14, -4], accel: 1.2 });
    for (let i = 0; i < 9; i++) struck(s, { at: 0.14 + i * 0.055 + s.between(0, 0.03), f: s.between(1700, 2900), ring: 0.2, peak: 0.6 - i * 0.04, modes: MODES.steel, dull: 1 });
  }), 2),
};

const rooms = {
  /** The drain under the house: water, drops in a long hall; a strip light that catches, a door far off, somebody on the grating above. */
  drain: {
    seconds: 39, level: -18,
    draw(s: Synth) {
      s.from(-0.35, () => s.air({ type: 'bandpass', freq: 480, q: 1.1, peak: 0.168, sways: { times: 5, by: 0.4, moves: 0.16 } }));
      s.from(0.45, () => s.air({ type: 'bandpass', freq: 1150, q: 1.6, peak: 0.056, sways: { times: 9, by: 0.6, moves: 0.2 } }));
      s.air({ type: 'lowpass', freq: 210, q: 0.5, peak: 0.16, sways: { times: 3, by: 0.4 } });
      for (const [at, pan] of [[3.4, 0.7], [29, -0.6]] as const) s.from(pan, () => { for (const [late, peak] of [[0, 0.08], [0.21, 0.06], [0.5, 0.11]] as const) tube(s, at + late, peak); });
      s.hall(1.5, 700, -3, () => s.from(0.5, () => { for (let i = 0; i < 5; i++) boot(s, 18 + i * 0.7 + s.between(0, 0.06), 0.13 - 0.02 * i); }));
      s.from(-0.2, () => s.strew(32, (at) => bubble(s, at, s.between(260, 620), s.between(0.02, 0.08))));
      s.hall(1.8, 1500, -4, () => s.strew(16, (at) => {
        const f = s.between(680, 1500);
        s.from(s.between(-0.8, 0.8), () => s.tone({ type: 'sine', freq: f, to: f * s.between(1.3, 1.7), at, dur: s.between(0.05, 0.1), attack: 0.003, peak: s.between(0.11, 0.27) }));
      }));
      s.hall(2.4, 500, -2, () => s.strew(2, (at) => s.from(s.between(-0.7, 0.7), () => iron(s, at, s.between(130, 170), 0.8, 0.065)))); // a door, far off
    },
  },
  /** At the doors, and near the end: what is behind the curtains can be heard. */
  behind: {
    seconds: 43, level: -22,
    draw(s: Synth) {
      s.hall(1.2, 500, -5, () => s.strew(5, (at, i) => s.from(i % 2 ? 0.5 : -0.5, () => breath(s, at, s.between(2.6, 3.6), [58, 52, 61, 49, 55][i], 0.13)))); // something that sleeps, or waits
      s.strew(3, (at, i) => drone(s, at, [116.5, 98, 110][i], 5, 0.07, 360));
      s.air({ type: 'bandpass', freq: 330, q: 1.1, peak: 0.42, sways: { times: 6, by: 0.45, moves: 0.25 } });
      s.strew(3, (at) => s.from(s.between(-0.5, 0.5), () => curtain(s, at, 1.4, 0.05)));
    },
  },
} satisfies Palette['rooms'];

/** One of the sides is a monster away from the end, or the thieves have hardly a card left to burn. */
const close = (board: Scp): boolean => [board.you, board.foe].some((side) => side.target - side.score <= 2) || board[sideOf(board, 'thieves')].hand_size === 0;

/** Money is heard by how much it is. */
const purse = (before: Scp, after: Scp, who: 'you' | 'foe'): Cue[] => {
  const n = Math.abs(after[who].money - before[who].money);
  return n ? [{ voice: 'coin', gain: Math.min(4, n - 2) }] : [];
};

/** The doors and the great curtain say themselves what is heard, on the moment the picture has it (`Corridor`, `Blow`, `Reveal`, `Peek`). */
const SELF = new Set(['run', 'close', 'break', 'way', 'take', 'open', 'reveal', 'look', 'lock', 'leave']);

function ofMove({ step, before, after, usual, theirs }: Moment<Scp>): Cue[] {
  const card = step.source ? after.cards[step.source] ?? before.cards[step.source] : undefined;
  const from = outOf(step);
  if (from) { // what comes out of the office or the water says itself on its way (`Sent.tsx`, `Water.tsx`)
    if (step.kind === 'end_turn') return usual.filter((cue) => cue.voice !== 'draw');
    if (step.source === null && sentOf(before, after).length) return []; // where nothing is seen on its way, it is heard as it stands there
    if (step.source !== null && step.kind === 'play' && from === 'water') return [{ voice: 'play' }]; // and whoever that is comes up later (`useHired`)
  }
  switch (step.kind) {
    case 'gain': return purse(before, after, theirs ? 'foe' : 'you');
    case 'draw': return [{ voice: 'draw' }];
    case 'drop': return [{ voice: 'tossed', after: theirs ? 0 : 0.12, pan: theirs ? -0.4 : 0 }]; // over the limit
    case 'heat': return [{ voice: 'heat', after: theirs ? 0 : 0.08 }];
    case 'run': return theirs ? [{ voice: 'strike' }] : [];
    case 'back': return [{ voice: 'away', pan: -0.3 }];
    case 'play': case 'lay': case 'door': // your own is heard when it lands
      if (!theirs) return usual;
      return [{ voice: step.kind === 'door' ? 'door-set' : step.kind === 'lay' ? 'curtain' : known(card) && card.kind === 'crew' ? 'splash' : 'play', after: 0.12 }];
    default: return SELF.has(step.kind) ? [] : usual;
  }
}

/** Somebody has looked behind a curtain, or had it drawn aside for good: what hangs there is known, and was not. */
const bared = (before: Scp, after: Scp): Cue[] => {
  const seen = ({ cards }: Scp, id: string | null) => id !== null && known(cards[id]) && (after.you.side === 'thieves' || !!cards[id].known); // the guards know it, and hear that the thieves do now
  return after.cells.some(({ card }, i) => card !== null && before.cells[i]?.card === card && seen(after, card) && !seen(before, card)) ? [{ voice: 'curtain' }] : [];
};

function ofBeat({ step, beat, before, after, usual }: Moment<Scp>): Cue[] {
  const seen = outOf(step) && sentOf(before, after).some((one) => one.what === 'draw'); // it is heard on its way
  const drawn = seen ? [] : usual.filter((cue) => cue.voice === 'draw');
  const goesOver = usual.filter((cue) => cue.voice === 'theirs'); // the turn, whatever the move was that ended yours
  if (!beat) return step.kind === 'draw' || SELF.has(step.kind) ? goesOver : [...goesOver, ...drawn, ...bared(before, after)];
  if (SELF.has(String(beat.kind)) || beat.sent) return [];
  switch (beat.kind) {
    case 'back': return [{ voice: 'away', pan: -0.3 }];
    case 'burn': return [{ voice: 'ashes' }];
    case 'heat': return [{ voice: 'heat' }];
    case 'money': return [...purse(before, after, 'you'), ...purse(before, after, 'foe')].slice(0, 1);
    case 'wreck': return [{ voice: 'wreck' }];
    case 'lost': { // who is arrested is told by the torch over them and the hands that take them (`torch`, `seized`)
      const card = before.cards[beat.targets?.[0] ?? ''];
      return known(card) && card.kind === 'crew' ? [] : [{ voice: 'lost' }];
    }
    default: return [...usual, ...bared(before, after)];
  }
}

export default {
  voices, rooms,
  room: (at) => (at.page === 'match' && (at.board.run || close(at.board)) ? ['drain', 'behind'] : ['drain']),
  hears: (m) => (m.is === 'move' ? ofMove(m) : ofBeat(m)),
} satisfies Palette<Scp>;
