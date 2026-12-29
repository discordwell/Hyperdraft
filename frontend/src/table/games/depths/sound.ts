/**
 * What Depths sounds like: water, a hull with people in it, brass and air. Nothing here is a tune.
 *
 * The stage (`scene/stage.ts`) lets the blows be heard itself, on the very picture where they land, so `hears` leaves those out and
 * says only what the board shows by itself: a boat goes in, down or up, the light sinks, tubes are loaded.
 * The wash, the laps at the quay, the halyards and the bell buoy follow `origin/main:yard/games/mothlight/client/audio/{sea,things}.ts`.
 */
import type { Cue, Palette, Voice } from '../../audio';
import { bell, bubble, chain, creak, drone, knock, MODES, note, paper, scrape, slap, splash, struck, thud, wood } from '../../audio/stuff';
import type { Rung } from '../../audio/ladder';
import type { Synth } from '../../audio/synth';
import { howSeen, isBoat, sideOf, type Card, type DepthsBoard } from './board-state';
import type { Heard } from './scene/stage';

const v = (ms: number, level: Rung, draw: (s: Synth) => void, variants: 1 | 2 | 3 = 3): Voice => ({ ms, level, variants, draw });

/** Air on its way up: bubbles from `at` over `span`, small ones first and close, higher as they rise. */
function rising(s: Synth, at: number, span: number, count: number, f: number, peak = 1): void {
  for (let i = 0; i < count; i++) {
    const u = i / count;
    bubble(s, at + span * u ** 1.3 + s.between(0, 0.03), s.between(0.75, 1.35) * f * (1 + 0.5 * u), peak * s.between(0.3, 1) * (1 - 0.6 * u));
  }
}
/** Something that goes off under water: the push, a roar that closes at once, and the air of it. `f` as in `thud`; `big` 0 to 1. */
function burst(s: Synth, at: number, f: number, big: number, peak = 1): void {
  thud(s, at, f, 0.16 + 0.3 * big, peak);
  s.burst({ at, dur: 0.2 + 0.5 * big, type: 'lowpass', freq: 1900 + 900 * big, to: 210, q: 0.7, attack: 0.001, peak: (0.9 + 0.6 * big) * peak });
  s.burst({ at, dur: 0.03 + 0.05 * big, type: 'bandpass', freq: s.vary(1150, 0.1), q: 0.6, attack: 0.0006, peak: 1.2 * peak });
  rising(s, at + 0.05, 0.25 + 0.6 * big, 4 + Math.round(9 * big), 330, 0.16 * peak);
}
/** A screw turning: noise that beats, `from` to `to` times a second. */
function screw(s: Synth, at: number, dur: number, from: number, to: number, freq: number, peak = 1, attack = 0.3): void {
  const beat = s.ctx.createGain(), depth = s.ctx.createGain();
  beat.gain.value = 0.5;
  depth.gain.value = 0.5;
  s.osc('sine', from, at, dur, to).connect(depth).connect(beat.gain);
  s.chain(s.noise(at, dur), s.filter('bandpass', freq, 1.1, { to: freq * (to / from) ** 0.6, at, until: at + dur }), beat, s.swell(at, dur * attack, dur * 0.25, dur * (0.75 - attack), peak));
}
/** A torpedo that comes closer for `dur` seconds: its screws, and its sonar sooner and sooner after its own echo. */
function homes(s: Synth, dur: number, count: number): void {
  screw(s, 0, dur + 0.03, 16, 40, 560, 1, 0.9);
  s.tone({ type: 'triangle', freq: 190, to: 420, at: 0, dur: dur + 0.02, attack: dur * 0.85, peak: 0.2 });
  for (let i = 0; i < count; i++) {
    const at = dur * (1 - (1 - i / count) ** 1.8);
    s.tone({ type: 'sine', freq: 1480 + 50 * i, at, dur: 0.045, attack: 0.003, peak: 0.14 + (0.3 * i) / count });
  }
}
/** Steel that gives: a long low complaint, its pitch sliding and never quite steady. */
function groan(s: Synth, at: number, dur: number, from: number, to: number, peak = 1): void {
  const o = s.osc('sawtooth', from, at, dur, to);
  const uneasy = s.ctx.createGain();
  uneasy.gain.value = 45; // cents
  s.osc('sine', s.between(4, 7), at, dur, 2.5).connect(uneasy).connect(o.detune);
  s.through([s.filter('bandpass', from * 4.2, 2.4, { to: to * 4.6, at, until: at + dur })], () => {
    s.chain(o, s.swell(at, dur * 0.22, dur * 0.2, dur * 0.58, peak));
    s.burst({ at, dur, type: 'bandpass', freq: from * 5, to: to * 5, q: 5, attack: dur * 0.3, peak: 0.5 * peak });
  });
}
/** Tanks: air and water changing places. Down it closes, up it opens. */
function tanks(s: Synth, dur: number, from: number, to: number, attack: number): void {
  s.burst({ at: 0, dur, type: 'bandpass', freq: s.vary(from, 0.06), to, q: 0.8, attack, peak: 1 });
  s.burst({ at: 0.04, dur: dur * 0.9, type: 'lowpass', freq: Math.min(from, to) * 1.5, q: 0.6, attack: attack * 1.5, peak: 0.7 });
  s.tone({ type: 'triangle', freq: from > to ? 236 : 150, to: from > to ? 128 : 262, at: 0.02, dur: dur * 0.9, attack: 0.1, peak: 0.28 });
  rising(s, 0.1, dur * 0.8, 9, 380, 0.2);
  knock(s, 0, 900, 0.5);
}

const voices = { // drawn in this order: what is heard first comes first
  // the hand: a chart, and brass that clicks
  press: v(100, 'press', (s) => {
    struck(s, { at: 0, f: s.vary(1180, 0.03), ring: 0.035, peak: 0.5, modes: MODES.bar, dull: 1.4 });
    knock(s, 0, 2300, 0.8, 0.008);
    s.tone({ type: 'sine', freq: 250, to: 190, at: 0, dur: 0.05, peak: 0.6 });
  }),
  over: v(70, 'pointer', (s) => paper(s, 0, 0.05, s.vary(1900, 0.1), 2700)),
  lift: v(170, 'lifted', (s) => {
    paper(s, 0, 0.12, 1200, 3000);
    knock(s, 0.002, 1500, 0.5, 0.008);
  }),
  aim: v(70, 'press', (s) => {
    struck(s, { at: 0, f: s.vary(1420, 0.02), ring: 0.03, peak: 0.6, modes: MODES.bar, dull: 1.5 });
    knock(s, 0, 2700, 0.5, 0.005);
  }),
  drop: v(140, 'lifted', (s) => {
    struck(s, { at: 0, f: s.vary(410, 0.03), ring: 0.06, peak: 0.7, dull: 1.3 });
    knock(s, 0, 1500, 0.9, 0.012);
  }),
  back: v(200, 'lifted', (s) => {
    paper(s, 0, 0.14, 2500, 1000);
    slap(s, 0.12, 180, 0.4);
  }),
  refuse: v(260, 'drawn', (s) => s.through([s.filter('lowpass', 1500)], () => {
    for (const [at, f] of [[0, 214], [0.1, 182]] as const) {
      struck(s, { at, f, ring: 0.1, peak: at ? 0.8 : 1, dull: 1.5 });
      knock(s, at, 700, 0.8, 0.014);
    }
  }), 2),

  // cards
  play: v(420, 'played', (s) => { // an order, laid on the chart
    paper(s, 0, 0.05, 1700, 2800, 0.5);
    slap(s, 0.028, 135);
    wood(s, 0.03, 205, 0.5, 0.1);
    struck(s, { at: 0.034, f: note('D5'), ring: 0.32, peak: 0.16, modes: MODES.bell, dull: 1.4 });
  }),
  takes: v(280, 'way', (s) => { // it goes into a boat: a hatch falls to under water, and is turned
    slap(s, 0, 150, 0.4);
    struck(s, { at: 0.012, f: s.vary(196, 0.04), ring: 0.13, peak: 0.8, dull: 1.4 });
    knock(s, 0.012, 1000, 0.7, 0.01);
    knock(s, 0.09, 1700, 0.35, 0.008);
    rising(s, 0.05, 0.16, 4, 520, 0.14);
  }),
  hushes: v(1000, 'works', (s) => s.hall(0.8, 700, -10, () => { // all of them stop their screws, and the dark comes down
    screw(s, 0, 0.8, 11, 3, 640, 0.9, 0.12);
    s.burst({ at: 0, dur: 0.85, type: 'lowpass', freq: 1300, to: 210, q: 0.9, attack: 0.16, peak: 0.8 });
    s.tone({ type: 'triangle', freq: 262, to: 147, at: 0.02, dur: 0.85, attack: 0.14, peak: 0.34 });
    knock(s, 0.74, 800, 0.4, 0.012); // the last switch
  }), 1),
  draw: v(160, 'drawn', (s) => {
    paper(s, 0, 0.1, 2500, 900);
    slap(s, 0.075, 210, 0.3);
  }),
  dealt: v(190, 'drawn', (s) => { // one of the first hand, on the chart table
    paper(s, 0, 0.07, 2500, 1100, 0.7);
    slap(s, 0.05, s.vary(170, 0.08), 0.6);
  }),

  // the match begins, and goes from one side to the other
  begin: v(2700, 'great', (s) => s.hall(0.8, 1200, -11, () => { // tanks open, and the water closes over her
    knock(s, 0, 1300, 0.7);
    s.burst({ at: 0, dur: 1.5, type: 'bandpass', freq: 2000, to: 300, q: 0.7, attack: 0.06, peak: 1 });
    thud(s, 0.02, 96, 0.36, 0.8);
    struck(s, { at: 0.024, f: 147, ring: 1, peak: 0.5, dull: 1.3 });
    groan(s, 0.7, 0.9, 98, 73, 0.2);
    rising(s, 0.3, 1.5, 18, 340, 0.24);
  }), 1),
  end: v(330, 'works', (s) => { // the telegraph's handle, round to stop
    for (let i = 0; i < 3; i++) knock(s, i * 0.045, 1900 - 220 * i, 0.5 + 0.2 * i, 0.009);
    struck(s, { at: 0.135, f: 262, ring: 0.12, peak: 0.9, dull: 1.3 });
    thud(s, 0.135, 150, 0.08, 0.5);
  }, 2),
  turn: v(1500, 'yours', (s) => s.hall(0.6, 2200, -14, () => { // two strokes of the ship's bell
    bell(s, 0, note('A4'), 0.9, 0.85, 3);
    bell(s, 0.24, note('A4'), 1.15, 1, 3);
  }), 1),
  theirs: v(1000, 'theirs', (s) => s.hall(0.8, 600, -8, () => { // the same bell, a long way down
    bell(s, 0, note('D4'), 0.75, 1, 9);
    s.burst({ at: 0, dur: 0.6, type: 'lowpass', freq: 420, to: 220, attack: 0.12, peak: 0.35 });
  }), 1),

  // boats move
  slips: v(780, 'played', (s) => {
    splash(s, 0, 0.42, 1500, 360, 1, 7);
    thud(s, 0, 140, 0.12, 0.6);
    struck(s, { at: 0.006, f: s.vary(262, 0.05), ring: 0.16, peak: 0.22, dull: 1.4 });
    rising(s, 0.22, 0.4, 6, 420, 0.14);
  }),
  moors: v(1000, 'played', (s) => { // a mine: in she goes, her chain runs out, and the floor holds it
    splash(s, 0, 0.3, 1700, 460, 0.8, 5);
    for (let i = 0; i < 4; i++) chain(s, 0.06 + i * 0.15, 0.15, 3 + i, 0.32 + 0.07 * i); // faster and faster
    thud(s, 0.7, 112, 0.16, 0.7);
    struck(s, { at: 0.7, f: s.vary(208, 0.03), ring: 0.2, peak: 0.4, dull: 1.3 });
  }),
  pulls: v(900, 'shown', (s) => { // a mine has felt somebody: iron strains, the chain breaks, and she goes
    s.tone({ type: 'triangle', freq: 165, to: 392, at: 0, dur: 0.62, attack: 0.3, peak: 0.4 });
    creak(s, 0, 0.24, 88, 0.5);
    struck(s, { at: 0.26, f: s.vary(523, 0.03), ring: 0.14, peak: 0.8, modes: MODES.steel, dull: 1.1 });
    knock(s, 0.26, 2200, 0.9);
    chain(s, 0.28, 0.3, 6, 0.3);
    s.burst({ at: 0.28, dur: 0.42, type: 'bandpass', freq: 500, to: 1500, q: 0.8, attack: 0.3, peak: 0.7 });
  }, 1),
  slides: v(1400, 'theirs', (s) => { // a great one
    chain(s, 0, 0.12, 3, 0.18);
    thud(s, 0.03, 74, 0.5, 1.4);
    splash(s, 0.03, 0.9, 1100, 200, 1.2, 6);
    struck(s, { at: 0.034, f: 147, ring: 0.5, peak: 0.42, dull: 1.3 });
    s.burst({ at: 0.36, dur: 0.6, type: 'bandpass', freq: 700, to: 300, q: 0.7, attack: 0.16, peak: 0.4 }); // the wave comes back
    rising(s, 0.4, 0.6, 7, 360, 0.15);
  }, 2),
  plunges: v(700, 'played', (s) => { // theirs goes in, over there: the water closes, and it takes its air down with it
    splash(s, 0, 0.3, 1250, 330, 0.9, 4);
    thud(s, 0.01, 128, 0.12, 0.5);
    s.burst({ at: 0.08, dur: 0.5, type: 'lowpass', freq: 900, to: 240, q: 0.8, attack: 0.08, peak: 0.5 });
    rising(s, 0.12, 0.42, 7, 360, 0.2);
  }),
  alarm: v(620, 'yours', (s) => s.hall(0.4, 1500, -14, () => { // one of mine is fired at, and it is mine to say who takes it: the klaxon, twice
    for (const [i, at] of [0, 0.26].entries()) {
      const o = s.osc('sawtooth', 392, at, 0.2, 466), p = s.osc('square', 588, at, 0.2, 699), mix = s.filter('bandpass', 1250, 1.1);
      for (const x of [o, p]) x.connect(mix);
      s.chain(mix, s.swell(at, 0.018, 0.12, 0.06, 0.5 + 0.12 * i));
      knock(s, at, 1900, 0.3, 0.008);
    }
  }), 1),
  chills: v(1100, 'works', (s) => s.hall(1, 2600, -8, () => { // water that is colder closes over them: it creaks like thin ice
    s.burst({ at: 0, dur: 0.8, type: 'bandpass', freq: 2600, to: 700, q: 0.9, attack: 0.12, peak: 0.7 });
    s.grains({ at: 0.05, span: 0.6, count: 14, dur: [0.004, 0.012], freq: [1800, 4200], q: 2.4, db: [-20, -9], accel: 0.8 });
    for (const [name, at] of [['A5', 0.04], ['E5', 0.2], ['D5', 0.42]] as const) struck(s, { at, f: note(name), ring: 0.4, peak: 0.24, modes: MODES.bell, dull: 1.2 });
  }), 1),
  shadow: v(1300, 'way', (s) => s.hall(0.9, 700, -8, () => { // something of theirs, somewhere in the dark
    screw(s, 0, 1.05, 7, 11, 520, 1, 0.4);
    s.tone({ type: 'triangle', freq: 232, to: 196, at: 0.05, dur: 0.9, attack: 0.3, peak: 0.24 });
    struck(s, { at: 0, f: 262, ring: 0.2, peak: 0.3, dull: 1.7 });
  })),
  dives: v(1100, 'played', (s) => tanks(s, 0.85, 1700, 330, 0.05)),
  rises: v(1050, 'played', (s) => tanks(s, 0.8, 420, 1600, 0.16)),
  loads: v(300, 'way', (s) => {
    scrape(s, 0, 0.11, 620, 880, 0.35);
    struck(s, { at: 0.11, f: s.vary(290, 0.03), ring: 0.1, peak: 0.8, dull: 1.3 });
    knock(s, 0.11, 1300, 0.8);
    knock(s, 0.17, 2100, 0.35, 0.007);
  }),

  // a shot
  tube: v(300, 'way', (s) => { // the wind-up: the tube fills
    knock(s, 0, 1700, 0.9);
    s.burst({ at: 0, dur: 0.17, type: 'bandpass', freq: 1300, to: 3300, q: 1, attack: 0.11, peak: 0.9 });
    s.tone({ type: 'triangle', freq: 170, to: 330, at: 0, dur: 0.16, attack: 0.08, peak: 0.3 });
  }),
  launch: v(620, 'works', (s) => {
    thud(s, 0, 132, 0.14, 0.9);
    s.burst({ at: 0, dur: 0.3, type: 'bandpass', freq: s.vary(900, 0.08), to: 240, q: 0.7, attack: 0.002, peak: 1.4 });
    s.burst({ at: 0, dur: 0.12, type: 'highpass', freq: 2200, attack: 0.002, peak: 0.25 });
    screw(s, 0.06, 0.5, 17, 27, 620, 0.35, 0.3);
    rising(s, 0.1, 0.4, 8, 460, 0.16);
  }),
  rush: v(720, 'works', (s) => { // the boat itself goes
    const o = s.osc('sawtooth', 74, 0, 0.62, 148), p = s.osc('square', 111, 0, 0.62, 222);
    const mix = s.filter('lowpass', 900, 1.2, { to: 1900, at: 0, until: 0.6 });
    for (const x of [o, p]) x.connect(mix);
    s.chain(mix, s.swell(0, 0.09, 0.3, 0.24, 0.32));
    s.burst({ at: 0, dur: 0.6, type: 'bandpass', freq: 800, to: 1700, q: 0.7, attack: 0.12, peak: 0.8 });
    thud(s, 0, 140, 0.1, 0.5);
  }),
  seeks: v(300, 'stirs', (s) => s.hall(0.4, 1800, -12, () => { // its own sonar, while nobody has decided who takes it
    s.tone({ type: 'sine', freq: s.vary(1480, 0.004), at: 0, dur: 0.07, attack: 0.003, peak: 0.8 });
    knock(s, 0, 700, 0.3, 0.01);
  })),
  runs: v(400, 'way', (s) => homes(s, 0.33, 5)), // it goes home, and is there as this ends
  closes: v(570, 'way', (s) => homes(s, 0.5, 7)),
  throws: v(480, 'works', (s) => { // a ship's own guns lob them over the sea
    thud(s, 0, 126, 0.16, 1);
    s.burst({ at: 0, dur: 0.17, type: 'bandpass', freq: s.vary(640, 0.08), to: 210, q: 0.8, attack: 0.001, peak: 1.4 });
    for (let i = 0; i < 3; i++) struck(s, { at: 0.02 + i * 0.045, f: s.vary(410 - 34 * i, 0.03), ring: 0.13, peak: 0.42, dull: 1.1 });
    s.burst({ at: 0.05, dur: 0.36, type: 'highpass', freq: 1500, attack: 0.09, peak: 0.12 }); // they go over
  }),
  barrels: v(700, 'works', (s) => {
    for (let i = 0; i < 4; i++) {
      splash(s, i * 0.05 + s.between(0, 0.012), 0.2, 1700 - 160 * i, 420, 0.75, 2);
      struck(s, { at: i * 0.05, f: s.vary(300 - 18 * i, 0.03), ring: 0.09, peak: 0.4, dull: 1.3 });
    }
    rising(s, 0.2, 0.4, 7, 500, 0.12);
  }, 2),
  pressure: v(800, 'works', (s) => s.hall(0.6, 800, -12, () => { // the deep pushes
    s.tone({ type: 'triangle', freq: 290, to: 96, at: 0, dur: 0.6, attack: 0.05, peak: 0.7 });
    s.burst({ at: 0, dur: 0.6, type: 'lowpass', freq: 900, to: 190, q: 1.6, attack: 0.14, peak: 1.2 });
    creak(s, 0.12, 0.35, 70, 0.5);
  }), 2),

  // what comes of it
  graze: v(300, 'light', (s) => {
    thud(s, 0, 158, 0.13, 0.9);
    s.burst({ at: 0, dur: 0.06, type: 'bandpass', freq: s.vary(1250, 0.08), q: 0.8, attack: 0.0006 });
    rising(s, 0.03, 0.2, 5, 520, 0.18);
  }),
  hit: v(720, 'blow', (s) => s.hall(0.45, 1100, -15, () => {
    burst(s, 0, 116, 0.25);
    struck(s, { at: 0.002, f: s.vary(247, 0.04), ring: 0.2, peak: 0.34, dull: 1.3 });
    s.grains({ at: 0.04, span: 0.2, count: 7, dur: [0.004, 0.012], freq: [500, 1900], q: 1.4, db: [-20, -11], accel: 1.4 });
  })),
  slam: v(1700, 'great', (s) => s.hall(1.1, 900, -11, () => {
    burst(s, 0, 84, 0.9, 1);
    struck(s, { at: 0.003, f: s.vary(165, 0.03), ring: 0.55, peak: 0.45, dull: 1.25 });
    s.grains({ at: 0.05, span: 0.5, count: 18, dur: [0.004, 0.018], freq: [420, 2200], q: 1.3, db: [-20, -8], accel: 1.5 });
    groan(s, 0.16, 0.6, 104, 70, 0.22);
  }), 2),
  hurt: v(1100, 'great', (s) => s.hall(0.5, 1100, -12, () => { // heard from inside: the deck comes up, the hull rings, a pipe goes
    thud(s, 0, 78, 0.38, 1.1);
    struck(s, { at: 0, f: 131, ring: 0.5, peak: 0.8, dull: 1.15 });
    struck(s, { at: 0.012, f: 208, ring: 0.3, peak: 0.45, dull: 1.3 });
    chain(s, 0.05, 0.22, 5, 0.22); // what hung on the wall
    s.burst({ at: 0.1, dur: 0.5, type: 'highpass', freq: 2600, to: 3600, attack: 0.03, peak: 0.13 });
    creak(s, 0.26, 0.4, 84, 0.4);
  }), 2),
  blocked: v(360, 'light', (s) => { // plates that hold
    struck(s, { at: 0, f: s.vary(349, 0.03), ring: 0.24, peak: 0.9, dull: 1.2 });
    knock(s, 0, 1700, 0.8, 0.012);
    thud(s, 0, 132, 0.14, 0.8);
    rising(s, 0.05, 0.16, 4, 560, 0.12);
  }),
  block: v(560, 'works', (s) => { // full ahead, into its way
    struck(s, { at: 0, f: note('A4'), ring: 0.22, peak: 0.3, modes: MODES.bell, dull: 1.5 });
    screw(s, 0, 0.48, 12, 26, 480, 1, 0.45);
  }, 2),
  unguards: v(640, 'works', (s) => { // plates give, one after another
    for (let i = 0; i < 3; i++) {
      struck(s, { at: i * 0.07, f: s.vary(466 - 74 * i, 0.03), ring: 0.13, peak: 0.8 - 0.12 * i, modes: MODES.steel, dull: 1.15 });
      knock(s, i * 0.07, 2300 - 300 * i, 0.8, 0.009);
    }
    scrape(s, 0.18, 0.2, 760, 300, 0.3);
    rising(s, 0.2, 0.35, 5, 430, 0.12);
  }, 2),
  grows: v(620, 'works', (s) => { // a pack that gains: the engine rooms answer one after another (the stage lets it climb with each shot of a turn)
    for (const [k, name] of (['D4', 'A4'] as const).entries()) {
      struck(s, { at: k * 0.085, f: note(name), ring: 0.24, peak: 0.7 + 0.2 * k, modes: MODES.bell, dull: 1.25 });
      knock(s, k * 0.085, 1500, 0.4, 0.008);
    }
    screw(s, 0, 0.42, 12, 24, 560, 0.5, 0.4);
  }, 1),
  mend: v(620, 'works', (s) => {
    for (const [i, at] of [0, 0.11, 0.22].entries()) {
      struck(s, { at, f: s.vary(523 + 60 * i, 0.02), ring: 0.09, peak: 0.6, modes: MODES.steel, dull: 1.3 });
      knock(s, at, 2100, 0.6, 0.008);
    }
    s.burst({ at: 0.24, dur: 0.3, type: 'bandpass', freq: 900, to: 2100, q: 1, attack: 0.12, peak: 0.3 });
  }, 2),
  sinks: v(2500, 'kills', (s) => s.hall(1, 900, -11, () => {
    burst(s, 0, 92, 0.7);
    groan(s, 0.22, 1.1, 118, 62, 0.42);
    creak(s, 0.4, 0.8, 58, 0.55);
    struck(s, { at: 0.62, f: 139, ring: 0.4, peak: 0.24, dull: 1.6 });
    rising(s, 0.15, 1.8, 26, 300, 0.24);
  }), 2),
  wreck: v(6400, 'ends', (s) => s.hall(2, 800, -7, () => { // a Flagship: blow after blow, her back breaks, and down she goes, and iron and water are heard as long as she is seen
    for (const [at, f, big, peak] of [[0, 104, 0.4, 0.4], [0.24, 98, 0.4, 0.46], [0.46, 92, 0.6, 0.55], [0.7, 84, 0.8, 0.65]] as const) burst(s, at, f, big, peak);
    burst(s, 0.95, 62, 1, 1.5);
    thud(s, 0.96, 46, 1.1, 1.5); // that one is felt
    struck(s, { at: 0.95, f: 98, ring: 1.6, peak: 0.9, dull: 1.05 });
    struck(s, { at: 0.98, f: 147, ring: 1.1, peak: 0.5, modes: MODES.casting, dull: 1.15 });
    scrape(s, 0.98, 0.6, 900, 280, 0.5);
    s.burst({ at: 1.05, dur: 4.6, type: 'lowpass', freq: 760, to: 150, q: 0.7, attack: 0.5, peak: 0.85 }); // the water goes into her
    for (const [at, dur, from, to, peak] of [[1.1, 1.7, 124, 58, 1.1], [2.2, 1.9, 92, 44, 1], [3.5, 1.8, 78, 38, 0.8]] as const) groan(s, at, dur, from, to, peak);
    for (const at of [1.4, 2.7, 3.9]) creak(s, at, 0.9, 50, 0.9);
    for (const [at, f] of [[1.9, 110], [2.9, 92], [3.8, 82]] as const) struck(s, { at, f, ring: 0.7, peak: 0.4, dull: 1.5 }); // a bulkhead, and another
    rising(s, 0.9, 4.6, 74, 280, 0.3);
    thud(s, 4.7, 52, 0.7, 0.8); // the bottom
  }), 1),

  // Sonar
  ping: v(1500, 'works', (s) => s.hall(1.3, 2600, -9, () => {
    s.tone({ type: 'sine', freq: 1174, at: 0, dur: 0.75, attack: 0.004, peak: 0.8 });
    s.tone({ type: 'sine', freq: 1179, to: 1168, at: 0.004, dur: 0.6, attack: 0.02, peak: 0.35 });
    s.tone({ type: 'sine', freq: 587, at: 0, dur: 0.2, attack: 0.004, peak: 0.18 });
  }), 1),
  echo: v(1200, 'way', (s) => s.hall(1, 1300, -5, () => {
    s.tone({ type: 'sine', freq: 1163, to: 1150, at: 0, dur: 0.5, attack: 0.012, peak: 0.6 });
    struck(s, { at: 0, f: 294, ring: 0.3, peak: 0.42, dull: 1.6 }); // and there is steel
  }), 1),

  // the light, and how it ends
  sinking: v(1900, 'works', (s) => s.hall(0.9, 900, -9, () => { // the light goes down one depth
    s.burst({ at: 0, dur: 1.3, type: 'bandpass', freq: 1500, to: 230, q: 1.2, attack: 0.22, peak: 0.8 });
    for (const [name, at] of [['A3', 0], ['E3', 0.3]] as const) s.brushed(note(name), at, 1, 0.3);
    struck(s, { at: 0.62, f: 196, ring: 0.5, peak: 0.3, dull: 1.8 });
  }), 1),
  lifting: v(1700, 'works', (s) => s.hall(0.9, 1800, -10, () => {
    s.burst({ at: 0, dur: 1.2, type: 'bandpass', freq: 260, to: 1700, q: 1.2, attack: 0.4, peak: 0.8 });
    for (const [name, at] of [['E3', 0], ['A3', 0.3]] as const) s.brushed(note(name), at, 0.9, 0.3);
  }), 1),
  // The last page, to its picture: she breaks the surface at 0.35 s and the water runs off her until 2; lost, she touches the ground at 0.43.
  win: v(2900, 'great', (s) => s.hall(1, 2600, -12, () => {
    s.burst({ at: 0, dur: 0.5, type: 'bandpass', freq: 380, to: 1900, q: 0.7, attack: 0.28, peak: 0.7 });
    rising(s, 0.02, 0.3, 7, 380, 0.25);
    splash(s, 0.34, 0.75, 2300, 500, 0.9, 7);
    s.burst({ at: 0.55, dur: 1.4, type: 'bandpass', freq: 2600, to: 1100, q: 0.6, attack: 0.12, peak: 0.3 });
    for (const [name, at, ring] of [['D4', 0.52, 1.5], ['A4', 0.7, 1.4], ['D4', 1.1, 1.6], ['D5', 1.28, 1.4]] as const) bell(s, at, note(name), ring, 0.55, 3);
    s.brushed(note('D3'), 0.5, 1.5, 0.35);
  }), 1),
  loss: v(2800, 'great', (s) => s.hall(0.9, 800, -9, () => { // and the silt goes up round her
    groan(s, 0, 0.6, 104, 78, 0.45);
    thud(s, 0.43, 82, 0.4, 0.9);
    struck(s, { at: 0.43, f: 139, ring: 0.9, peak: 0.55, modes: MODES.casting, dull: 1.2 });
    s.burst({ at: 0.44, dur: 1.5, type: 'lowpass', freq: 900, to: 180, attack: 0.05, peak: 0.6 });
    groan(s, 0.9, 1, 82, 55, 0.35);
    rising(s, 0.6, 1.6, 12, 270, 0.22);
    bell(s, 0.95, note('Bb3'), 1.5, 0.45, 7);
  }), 1),
} satisfies Record<Heard, Voice> & Record<string, Voice>;

/** Water against stone: it comes in, draws back, and leaves a few bubbles. */
function lap(s: Synth, at: number, peak: number): void {
  const dur = s.between(0.9, 1.7), from = s.between(620, 900), to = s.between(260, 380);
  s.burst({ at, dur, type: 'bandpass', freq: from, to, q: 0.8, attack: dur * 0.28, peak });
  s.burst({ at: at + dur * 0.45, dur: dur * 0.9, type: 'bandpass', freq: to * 1.6, to: from * 1.5, q: 0.9, attack: dur * 0.35, peak: 0.35 * peak });
  rising(s, at + dur * 0.3, dur * 0.6, Math.round(s.between(1, 4)), 460, 0.12 * peak);
}

const rooms: Palette['rooms'] = {
  /** Where one chooses a fleet: a harbour at night. */
  quay: {
    seconds: 40, tail: 5, level: -18,
    draw(s) {
      for (const pan of [-0.7, 0.7]) s.from(pan, () => s.air({ type: 'lowpass', freq: 460, q: 0.5, peak: 0.5, sways: { times: pan < 0 ? 5 : 4, by: 0.45, moves: 0.35 } }));
      s.from(0.2, () => s.air({ type: 'bandpass', freq: 640, q: 0.8, peak: 0.07, sways: { times: 3, by: 0.7, moves: 0.4 } }));
      s.strew(11, (at) => s.from(s.between(-0.8, 0.8), () => lap(s, at, s.between(0.35, 0.8))));
      s.strew(4, (at) => s.from(s.between(-0.7, 0.7), () => { // a gust sets a line tapping at its mast, slower as it lets go
        const f = s.between(1900, 2600);
        for (let i = 0, t = at; i < 4; i++, t += s.between(0.26, 0.4) * (1 + i * 0.12)) struck(s, { at: t, f, ring: 0.16, peak: 0.05 * 0.85 ** i, modes: [0.51, 1, 1.47], dull: 0.8 });
      }));
      s.strew(2, (at) => s.from(s.between(-0.5, 0.5), () => creak(s, at, 0.6, s.between(74, 92), 0.16)));
      s.from(0.55, () => s.hall(1.6, 2000, -4, () => s.strew(3, (at, i) => { // the buoy past the wall
        bell(s, at, note('D5'), 2.6, 0.07, 3);
        if (i !== 1) bell(s, at + s.between(0.7, 1.1), note('A4'), 3, 0.055, 3);
      })));
    },
  },
  /** Under water, inside a boat. */
  under: {
    seconds: 41, tail: 5, level: -18,
    draw(s) {
      for (const pan of [-0.8, 0.8]) {
        s.from(pan, () => {
          s.air({ type: 'lowpass', freq: 300, q: 0.5, peak: 0.32, sways: { times: pan < 0 ? 3 : 4, by: 0.4, moves: 0.35 } });
          s.air({ type: 'bandpass', freq: 420, q: 2.4, peak: 0.096, sways: { times: pan < 0 ? 4 : 3, by: 0.6, moves: 0.45 } }); // the water's own hum, as it goes by
        });
      }
      for (const [at, pan] of [[4, -0.5], [24, 0.6]] as const) s.from(pan, () => { // one of the others goes by above, and is gone
        screw(s, at, 7, 3.4, 2.9, 300, 0.5, 0.5);
        drone(s, at + 0.5, 98, 6, 0.09, 420);
      });
      s.through([s.filter('lowpass', 800)], () => s.from(-0.6, () => { for (const [at, f] of [[16.5, 420], [16.9, 390], [17.6, 405]] as const) struck(s, { at, f, ring: 0.14, peak: 0.07, dull: 1.4 }); })); // somebody puts a wrench down
      s.strew(4, (at) => s.from(s.between(-0.8, 0.8), () => rising(s, at, s.between(0.6, 1.4), Math.round(s.between(4, 8)), s.between(240, 460), 0.09)));
      s.hall(1.5, 700, -3, () => {
        s.strew(2, (at) => s.from(s.between(-0.7, 0.7), () => groan(s, at, s.between(1.2, 1.9), s.between(96, 118), s.between(76, 90), 0.05))); // the hull settles
        s.strew(1, (at) => s.from(0.6, () => s.tone({ type: 'sine', freq: 880, to: 872, at, dur: 1, attack: 0.02, peak: 0.028 }))); // somebody else, listening
      });
    },
  },
  /** Their Flagship is nearly gone: one's own engines at full speed, orders by the telegraph, and the Sonar that has her and does not let go. With `under`. */
  hunt: {
    seconds: 43, tail: 4, level: -19,
    draw(s) {
      s.from(0.1, () => s.air({ type: 'bandpass', freq: 520, q: 0.7, peak: 0.16, sways: { times: 5, by: 0.4, moves: 0.3 } })); // the water goes by
      for (const [at, pan, f] of [[0, -0.35, 82], [13, 0.2, 73], [27, -0.1, 98]] as const) s.from(pan, () => { // she works up, eases, and works up again
        screw(s, at, 17, 4.6, 7.4, 330, 0.4, 0.5);
        drone(s, at + 5, f, 4, 0.08, 360);
      });
      s.from(-0.5, () => { for (const at of [2.2, 15.4, 31]) for (let i = 0; i < 3; i++) { knock(s, at + i * 0.05, 1700 - 200 * i, 0.1, 0.01); if (i === 2) struck(s, { at: at + 0.16, f: 262, ring: 0.2, peak: 0.09, dull: 1.4 }); } });
      s.hall(1.3, 1700, -2, () => s.from(0.55, () => { for (const [i, at] of [4, 8.6, 12.4, 18, 21.6, 24.4, 33.5, 36.8, 39.2].entries()) s.tone({ type: 'sine', freq: i % 3 ? 988 : 1174, at, dur: 0.6, attack: 0.012, peak: 0.075 }); })); // sooner and sooner, three times over
      s.strew(3, (at) => s.from(s.between(-0.7, 0.7), () => rising(s, at, s.between(0.6, 1.1), 6, 360, 0.08)));
    },
  },
  /** With little hull left: the pump that works, stops and takes hold again, water coming in, plates that talk. With `under`. */
  strain: {
    seconds: 47, tail: 4, level: -22,
    draw(s) {
      s.from(-0.4, () => s.air({ type: 'highpass', freq: 2600, peak: 0.03, sways: { times: 5, by: 0.5 } })); // a leak
      s.from(0.25, () => {
        for (const at of [1, 2.9, 5, 6.8, 15.5, 17.7, 19.5, 28.4, 30.2, 32.3, 34.1, 42, 44.1]) { // the pump
          s.tone({ type: 'triangle', freq: 236, to: 150, at, dur: 0.14, peak: 0.13 });
          s.burst({ at: at + 0.2, dur: 0.7, type: 'bandpass', freq: 420, to: 300, q: 1.2, attack: 0.2, peak: 0.13 });
        }
      });
      s.hall(1.4, 1100, -7, () => {
        s.strew(4, (at) => s.from(s.between(-0.8, 0.8), () => creak(s, at, s.between(0.3, 0.6), s.between(56, 88), s.between(0.12, 0.22))));
        s.strew(2, (at) => s.from(s.between(-0.6, 0.6), () => struck(s, { at, f: s.between(150, 210), ring: 0.5, peak: 0.12, dull: 1.6 })));
      });
    },
  },
};

/** What the frame would let be heard of a blow. */
const WATERS = new Set(['graze', 'hit', 'slam', 'hurt', 'blocked', 'block', 'heal', 'fall']);
const LOW = 0.4;
const FALLS_S = 0.4;
const weight = (card: Card): number => (card.hull ?? 2) + (card.power ?? 1);
const pan = (mine: boolean): number => (mine ? -0.3 : 0.35);

/** What the water shows by itself between two boards: boats that go in, down and up. */
/** `fall`: the boats come from where their card was held up, and are heard as they get there. */
function boatsMove(before: DepthsBoard, after: DepthsBoard, fall: boolean): Cue[] {
  const heard: Cue[] = [];
  for (const [id, card] of Object.entries(after.cards)) {
    const was = before.cards[id];
    const side = sideOf(after, id);
    if (!isBoat(card) || !side) continue;
    const mine = side === 'you';
    if (!sideOf(before, id)) {
      const w = weight(card);
      if (howSeen(card, mine) !== 'hull' && (!fall || card.kind === 'dark')) heard.push({ voice: 'shadow', pan: pan(mine) });
      else if (card.kind === 'mine') heard.push({ voice: 'moors', pan: pan(mine), after: fall ? FALLS_S : 0 });
      else heard.push({ voice: w >= 8 ? 'slides' : 'slips', pan: pan(mine), gain: w >= 8 ? Math.min(4, (w - 8) * 1.2 + 1) : w * 0.9 - 5, pitch: w >= 8 ? 0 : 5 - w, after: fall ? FALLS_S : 0 }); // a 5 is heard to be more than a 2
    } else if (was && isBoat(was) && was.depth !== card.depth) {
      heard.push({ voice: card.depth! > was.depth! ? 'dives' : 'rises', pan: pan(mine), gain: Math.min(2, weight(card) * 0.35 - 2) });
    }
  }
  return heard.slice(0, 3).map((cue, i) => ({ ...cue, after: (cue.after ?? 0) + i * 0.09 }));
}

export default {
  voices,
  rooms,
  music: () => import('./music'),
  room(at) {
    if (!('board' in at)) return ['quay'];
    if (at.page === 'end') return [at.won ? 'quay' : 'under']; // who has won comes up for air
    const { you, foe } = at.board, low = (side: typeof you) => side.hull <= side.hull_max * LOW;
    return ['under', ...(low(you) ? ['strain'] : []), ...(low(foe) ? ['hunt'] : [])];
  },
  hears({ is, step, beat, before, after, theirs, usual }) {
    // The boats themselves are heard as they go in (`boatsMove`), and a torpedo from its tube on (the stage).
    if (is === 'move' && theirs && step.kind === 'launch' && after.cards[step.source!] && after.cards[step.source!].kind !== 'dark') return [{ voice: 'takes', gain: -1 }, ...usual]; // her card is turned up: a mine did it in silence (2026-12-29)
    if (is === 'move') return ['launch', 'dive', 'rise', 'fire', 'look'].includes(step.kind) || (theirs ? step.kind === 'end' : step.kind === 'play' && step.beats.some((b) => b.kind === 'play')) ? [] : usual; // your bell follows on theirs, and your order is heard where it arrives (the stage)
    const nth = beat?.kind === 'moves' ? step.beats.filter((b) => b.kind === 'moves').findIndex((b) => b.target === beat.to) : 0; // a fleet that dives is one sound, and three boats are a fleet
    const heard = nth > 2 ? [] : boatsMove(before, after, theirs || step.kind === 'play').map((cue) => (nth > 0 ? { ...cue, gain: (cue.gain ?? 0) - 3 * nth } : cue.voice === 'shadow' && beat?.unseen ? { ...cue, after: 0.5 } : cue)); // she is on her way down by then
    if (after.light !== before.light) heard.push({ voice: after.light > before.light ? 'sinking' : 'lifting' });
    if (beat?.kind === 'load') heard.push({ voice: 'loads', pan: pan(sideOf(after, String(beat.to)) === 'you') });
    return [...heard, ...usual.filter((cue) => !WATERS.has(cue.voice))];
  },
} satisfies Palette<DepthsBoard>;
