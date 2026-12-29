/**
 * What Kindling is heard with: paper on cloth, matches, flames and wax, a small brass bell, and the comb of a music box, in which
 * each of the five lights has its note. The strokes are the roguelikes' (`table/audio/stuff.ts`), which the owner has heard.
 */
import type { Cue, Moment, Palette, Rung, Voice } from '../../audio';
import { bell, bubble, creak, drone, embers, flame, glass, knock, note, paper, slap, splash, struck, thud, wood } from '../../audio/stuff';
import type { Synth } from '../../audio/synth';
import { sideOf } from './beat';
import { BLOWS, type Sprite } from './blows';
import { burstOf, type Burst } from './strikes';
import type { Card, KinBoard, Light } from './types';

const v = (ms: number, level: Rung, draw: (s: Synth) => void, variants: 1 | 2 | 3 = 3): Voice => ({ ms, level, variants, draw });

/** One tooth of a music box. */
function tine(s: Synth, at: number, f: number, ring: number, peak = 1): void {
  s.modal(at, [{ f, decay: ring, amp: 0.7 * peak }, { f: f * 2.01, decay: ring * 0.5, amp: 0.17 * peak }, { f: f * 5.42, decay: ring * 0.13, amp: 0.13 * peak }]);
  knock(s, at, f * 3.2, 0.12 * peak, 0.006);
}
const tines = (s: Synth, names: readonly string[], at: number, apart: number, ring: number, peak = 1): void =>
  names.forEach((name, i) => tine(s, at + i * apart, note(name), ring * (1 - 0.06 * i), peak * (0.8 + (0.2 * i) / names.length)));
/** Paper that is bent, torn or let fall. */
const crumple = (s: Synth, at: number, span: number, count: number, peak = 1, low = 900): void =>
  s.grains({ at, span, count, dur: [0.004, 0.02], freq: [low, low * 4.2], q: 1.1, db: [20 * Math.log10(peak) - 14, 20 * Math.log10(peak) - 3], accel: 1.3 });
/** A card on the tablecloth: flat, and soft under it. */
function cloth(s: Synth, at: number, peak = 1): void {
  s.burst({ at, dur: 0.05, type: 'lowpass', freq: s.vary(1500, 0.1), q: 0.7, attack: 0.001, peak: 1.1 * peak });
  thud(s, at, s.vary(150, 0.05), 0.1, 0.5 * peak);
}
/** The head of a match along its box, and the fire that jumps out of it. */
function strike(s: Synth, at: number, peak = 1): void {
  s.burst({ at, dur: 0.11, type: 'bandpass', freq: s.vary(2300, 0.08), to: 4300, q: 1.6, attack: 0.03, peak: 0.7 * peak });
  s.grains({ at, span: 0.1, count: 14, dur: [0.002, 0.007], freq: [2200, 5200], q: 1.4, db: [20 * Math.log10(peak) - 14, 20 * Math.log10(peak) - 5] });
  flame(s, at + 0.09, 0.4, 150, 0.9 * peak);
}
/** A wick pinched out: the hiss of it, and its breath of smoke. */
function pinched(s: Synth, at: number, peak = 1): void {
  s.burst({ at, dur: 0.16, type: 'bandpass', freq: 4200, to: 1700, q: 0.8, attack: 0.002, peak });
  s.burst({ at: at + 0.05, dur: 0.42, type: 'bandpass', freq: 1300, to: 520, q: 0.7, attack: 0.09, peak: 0.45 * peak });
}
const breath = (s: Synth, at: number, dur: number, from: number, to: number, peak = 1): void =>
  s.burst({ at, dur, type: 'bandpass', freq: from, to, q: 0.8, attack: dur * 0.45, peak });
/** A cut-out figure that goes down flat. */
function topple(s: Synth, at: number, peak = 1): void {
  paper(s, Math.max(0, at - 0.09), 0.1, 700, 2100, 0.5 * peak);
  slap(s, at, 125, peak);
}

/** Whoever is hurt and does not fall says so, small, right after the blow: the vast growl, the grown grunt, the small ones squeak, and each creature has a call of its own
 * out of these, by its name. From where its tone goes, over what, to where. */
const CALLS = [[1, 0.8, 0.62], [0.8, 1.14, 0.72], [1, 1.02, 0.55], [0.7, 0.96, 0.9], [1.12, 0.76, 0.86], [0.92, 0.7, 0.5]] as const;
const THROATS = { small: { f: 430, ms: 170, mouth: 1500, type: 'triangle' }, grown: { f: 188, ms: 250, mouth: 820, type: 'sawtooth' }, vast: { f: 88, ms: 420, mouth: 430, type: 'sawtooth' } } as const;
const callOf = (form: string) => [...form].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 997, 7) % CALLS.length;
const ANSWERS: Record<string, Voice> = Object.fromEntries(Object.entries(THROATS).flatMap(([size, { f, ms, mouth, type }]) => CALLS.map(([a, b, c], k) => [`answer.${size}.${k}`, v(ms + 60, 'works', (s) => {
  const base = s.vary(f * (0.84 + 0.08 * k), 0.04), long = ms / 1000;
  s.through([s.filter('bandpass', mouth * (0.85 + 0.07 * k), 1.3)], () => {
    s.tone({ type, freq: base * a, to: base * b, at: 0, dur: long * 0.45, attack: 0.012, peak: 1, hold: long * 0.2 });
    s.tone({ type, freq: base * b, to: base * c, at: long * 0.36, dur: long * 0.64, attack: 0.02, peak: 0.8 });
  });
  if (size === 'vast') creak(s, 0.03, long * 0.8, base * 1.6, 0.3);
  breath(s, 0, long * 0.7, mouth * 1.6, mouth * 0.7, 0.25);
}, 2)] as const)));

const voices: Record<string, Voice> = {
  // ---- the hand
  press: v(90, 'press', (s) => {
    wood(s, 0, s.vary(520, 0.03), 0.7, 0.05);
    paper(s, 0, 0.035, 2400, 1600, 0.4);
  }),
  over: v(70, 'pointer', (s) => paper(s, 0, 0.05, s.vary(1900, 0.1), 2900)),
  // These three come in one breath, and what it was done for is heard right after them: so they are short and soft.
  lift: v(120, 'lifted', (s) => {
    paper(s, 0, 0.09, 1200, 3300);
    crumple(s, 0.004, 0.06, 3, 0.4, 1500);
  }),
  aim: v(150, 'press', (s) => tine(s, 0, s.vary(note('A5'), 0.004), 0.11, 0.7)),
  drop: v(90, 'lifted', (s) => { // out of the hand; `down` and `lay` are where it touches the cloth
    paper(s, 0, 0.07, 2700, 1300, 0.7);
    s.burst({ at: 0, dur: 0.03, type: 'lowpass', freq: 900, attack: 0.001, peak: 0.4 });
  }),
  back: v(270, 'lifted', (s) => {
    paper(s, 0, 0.15, 2500, 1000);
    cloth(s, 0.12, 0.4);
  }),
  refuse: v(240, 'drawn', (s) => {
    for (const [at, f] of [[0, 196], [0.095, 165]] as const) wood(s, at, f, at ? 0.8 : 1, 0.09);
  }, 2),
  // ---- the cards
  play: v(180, 'way', (s) => {
    paper(s, 0, 0.13, 1300, 3000);
    paper(s, 0.02, 0.1, 500, 900, 0.4);
  }),
  /** A card on linen. */
  down: v(200, 'played', (s) => {
    cloth(s, 0);
    thud(s, 0, 132, 0.12, 0.4);
    paper(s, 0.01, 0.09, 1500, 700, 0.25);
  }),
  /** Heard more often than anything else, and so the softest of what the cards do. */
  draw: v(110, 'drawn', (s) => paper(s, 0, 0.08, s.vary(2100, 0.12), s.vary(1000, 0.1))),
  /** One of the first hand lies down on the cloth. */
  dealt: v(200, 'drawn', (s) => {
    paper(s, 0, 0.07, 2600, 1100, 0.6);
    cloth(s, 0.05, 0.6);
  }),
  /** It touches the cloth, and the creature stands up out of it. */
  lay: v(480, 'shown', (s) => {
    slap(s, 0, 118, 0.8);
    cloth(s, 0);
    thud(s, 0, 118, 0.14, 0.6);
    paper(s, 0.05, 0.13, 700, 2700, 0.7);
    crumple(s, 0.14, 0.1, 5, 0.5, 1300);
    tine(s, 0.17, s.vary(note('D5'), 0.003), 0.26, 0.18);
  }),
  /** From behind to the front: paper feet. */
  walk: v(430, 'way', (s) => {
    for (const [i, at] of [0, 0.13, 0.26].entries()) {
      cloth(s, at, 0.6 + 0.2 * i);
      paper(s, at, 0.05, 1400, 2300, 0.4);
    }
  }, 2),
  /** Their small ones, from one foot to the other, while they choose who goes to the front. */
  stirs: v(200, 'stirs', (s) => {
    cloth(s, 0, 0.6);
    cloth(s, 0.055, 0.4);
    paper(s, 0.01, 0.06, 1300, 2200, 0.35);
  }),
  // ---- fire and light
  feed: v(840, 'works', (s) => {
    strike(s, 0);
    crumple(s, 0.2, 0.4, 12, 0.5, 700);
    embers(s, 0.22, 0.5, 13, 0.55);
  }),
  ember: v(420, 'drawn', (s) => {
    tine(s, 0, note('A4'), 0.34);
    embers(s, 0, 0.16, 7, 0.6);
  }, 2),
  rain: v(300, 'drawn', (s) => {
    tine(s, 0, note('E5'), 0.32, 0.8);
    bubble(s, 0, 620, 0.6);
    bubble(s, 0.07, 880, 0.35);
  }, 2),
  leaf: v(420, 'drawn', (s) => {
    tine(s, 0, note('B4'), 0.32, 0.8);
    crumple(s, 0, 0.14, 7, 0.6, 1700);
  }, 2),
  sun: v(520, 'drawn', (s) => {
    tine(s, 0, note('F#5'), 0.36, 0.7);
    s.brushed(note('F#4'), 0, 0.34, 0.4);
  }, 2),
  moon: v(520, 'drawn', (s) => {
    glass(s, 0, note('D5'), 0.42, 0.8);
    breath(s, 0, 0.3, 900, 500, 0.2);
  }, 2),
  /** A light on its way to somebody: a breath, and one tooth of the comb, gone as it arrives. */
  flit: v(300, 'way', (s) => {
    breath(s, 0, 0.24, s.vary(800, 0.1), 2700);
    tine(s, 0.05, s.vary(note('A5'), 0.004), 0.2, 0.3);
  }),
  /** A light goes out of a cup. */
  dim: v(330, 'drawn', (s) => {
    pinched(s, 0, 0.6);
    s.tone({ type: 'triangle', freq: note('B4'), to: note('E4'), at: 0, dur: 0.24, attack: 0.004, peak: 0.45 });
  }, 2),
  /** A ghost is drawn in, and swallowed. */
  eat: v(620, 'works', (s) => {
    breath(s, 0, 0.34, 420, 1900);
    for (const [at, f] of [[0.33, 420], [0.4, 300]] as const) s.tone({ type: 'triangle', freq: f, to: f * 0.55, at, dur: 0.1, attack: 0.005, peak: 0.8 });
    glass(s, 0.05, note('A5'), 0.4, 0.14);
  }, 2),
  /** The shadow comes off the wall, steps into the creature, and light falls on it: at 0.38 s. */
  grow: v(1300, 'prize', (s) => s.hall(0.7, 2200, -14, () => {
    s.chain(s.noise(0, 0.42), s.filter('bandpass', 260, 0.8, { to: 1500, at: 0, until: 0.4 }), s.swell(0, 0.34, 0.02, 0.05, 0.9));
    for (const at of [0.08, 0.2, 0.3]) paper(s, at, 0.09, 600, 1900, 0.5);
    thud(s, 0.38, 118, 0.2, 0.9);
    flame(s, 0.37, 0.5, 130, 0.6);
    tines(s, ['D4', 'A4', 'D5', 'F#5'], 0.39, 0.055, 0.7, 0.55);
  }), 2),
  /** The same into one of the largest: at 0.47 s. */
  tower: v(1900, 'great', (s) => s.hall(1, 1700, -12, () => {
    s.chain(s.noise(0, 0.52), s.filter('bandpass', 190, 0.8, { to: 1400, at: 0, until: 0.48 }), s.swell(0, 0.43, 0.02, 0.05, 1.3));
    for (const at of [0.01, 0.15, 0.28, 0.39]) paper(s, at, 0.1, 420, 1500, 0.7);
    thud(s, 0.47, 86, 0.42, 1.3);
    s.burst({ at: 0.47, dur: 0.16, type: 'bandpass', freq: 900, to: 360, q: 0.6, attack: 0.001, peak: 1.3 });
    flame(s, 0.46, 0.8, 110, 0.9);
    embers(s, 0.55, 0.6, 14, 0.4);
    tines(s, ['D4', 'A4', 'D5', 'F#5', 'A5', 'D6'], 0.49, 0.06, 1, 0.5);
    s.brushed(note('D3'), 0.48, 0.9, 0.35);
  }), 1),
  /** On the bench it is lit up on the wall, at 0.07 s, and comes down on its stand at 0.68. */
  risen: v(1300, 'prize', (s) => s.hall(0.7, 2200, -14, () => {
    s.chain(s.noise(0, 0.12), s.filter('bandpass', 400, 0.8, { to: 1500, at: 0, until: 0.1 }), s.swell(0, 0.06, 0.01, 0.04, 0.8));
    flame(s, 0.06, 0.5, 130, 0.6);
    tines(s, ['D4', 'A4', 'D5', 'F#5'], 0.08, 0.055, 0.7, 0.55);
    s.chain(s.noise(0.42, 0.26), s.filter('bandpass', 1500, 0.8, { to: 420, at: 0.42, until: 0.66 }), s.swell(0.42, 0.2, 0.01, 0.05, 0.6));
    thud(s, 0.68, 128, 0.16, 0.9);
    paper(s, 0.68, 0.09, 700, 2100, 0.5);
  }), 2),
  /** One of the largest there: lit at 0.1 s, down at 0.93. */
  towers: v(1900, 'great', (s) => s.hall(1, 1700, -12, () => {
    s.chain(s.noise(0, 0.16), s.filter('bandpass', 260, 0.8, { to: 1400, at: 0, until: 0.13 }), s.swell(0, 0.09, 0.02, 0.05, 1.3));
    s.burst({ at: 0.1, dur: 0.18, type: 'bandpass', freq: 900, to: 360, q: 0.6, attack: 0.001, peak: 1.2 });
    thud(s, 0.1, 78, 0.4, 0.8);
    flame(s, 0.09, 0.8, 110, 0.9);
    tines(s, ['D4', 'A4', 'D5', 'F#5', 'A5', 'D6'], 0.12, 0.06, 1, 0.5);
    s.brushed(note('D3'), 0.11, 0.9, 0.35);
    s.chain(s.noise(0.6, 0.34), s.filter('bandpass', 1200, 0.8, { to: 300, at: 0.6, until: 0.92 }), s.swell(0.6, 0.28, 0.01, 0.05, 0.9));
    thud(s, 0.93, 96, 0.3, 1.2);
    for (const at of [0.93, 1.01]) paper(s, at, 0.1, 500, 1700, 0.6);
  }), 1),
  /** Growing backwards: the light goes out of it, its shadow draws back into the wall, and the small one is left standing: at 0.2 s. */
  shrink: v(620, 'light', (s) => s.hall(0.5, 1900, -15, () => {
    pinched(s, 0, 0.5);
    s.chain(s.noise(0.02, 0.24), s.filter('bandpass', 1700, 0.8, { to: 300, at: 0.02, until: 0.22 }), s.swell(0.02, 0.03, 0.05, 0.14, 0.9));
    tines(s, ['F#5', 'D5', 'A4', 'D4'], 0.01, 0.055, 0.32, 0.5);
    for (const at of [0.05, 0.13]) paper(s, at, 0.08, 1900, 600, 0.5);
    slap(s, 0.2, 170, 0.55);
  }), 2),
  /** One of the largest: at 0.25 s. */
  dwindle: v(900, 'great', (s) => s.hall(0.8, 1600, -13, () => {
    pinched(s, 0, 0.8);
    thud(s, 0.01, 78, 0.34, 0.9);
    s.chain(s.noise(0.02, 0.3), s.filter('bandpass', 1500, 0.8, { to: 190, at: 0.02, until: 0.28 }), s.swell(0.02, 0.03, 0.08, 0.17, 1.4));
    tines(s, ['D6', 'A5', 'F#5', 'D5', 'A4', 'D4'], 0.01, 0.045, 0.45, 0.5);
    for (const at of [0.04, 0.11, 0.18]) paper(s, at, 0.09, 1500, 420, 0.6);
    slap(s, 0.25, 165, 0.6);
  }), 1),
  // ---- blows
  /** Drawn back, and off: the swish is over before the blow lands. */
  leap: v(340, 'way', (s) => {
    crumple(s, 0, 0.09, 4, 0.5, 700);
    s.chain(s.noise(0.05, 0.28), s.filter('bandpass', s.vary(500, 0.1), 0.9, { to: s.vary(2100, 0.1), at: 0.05, until: 0.3 }), s.swell(0.05, 0.19, 0.01, 0.07, 1));
  }),
  graze: v(230, 'light', (s) => {
    s.burst({ at: 0, dur: 0.06, type: 'bandpass', freq: s.vary(1800, 0.08), to: 1000, q: 0.8, attack: 0.0006, peak: 0.8 });
    thud(s, 0, 165, 0.12, 0.8);
    crumple(s, 0.02, 0.09, 4, 0.3);
  }),
  /** Pasteboard on pasteboard: it claps, and bends. */
  hit: v(400, 'blow', (s) => s.hall(0.35, 1300, -16, () => {
    slap(s, 0, 128, 0.7);
    thud(s, 0, 128, 0.21, 1.1);
    s.burst({ at: 0, dur: 0.12, type: 'bandpass', freq: s.vary(850, 0.08), to: 420, q: 0.7, attack: 0.0008, peak: 1.6 });
    crumple(s, 0.03, 0.2, 9, 0.5, 700);
  })),
  slam: v(620, 'great', (s) => s.hall(0.6, 1500, -13, () => {
    thud(s, 0, 94, 0.36, 1.1);
    slap(s, 0, 104, 1.1);
    s.burst({ at: 0, dur: 0.14, type: 'bandpass', freq: s.vary(950, 0.08), to: 380, q: 0.6, attack: 0.0008, peak: 1.9 });
    s.burst({ at: 0.03, dur: 0.26, type: 'bandpass', freq: 2600, to: 900, q: 0.7, attack: 0.02, peak: 0.4 }); // torn
    crumple(s, 0.04, 0.34, 16, 0.5, 600);
  }), 2),
  ...ANSWERS,
  blocked: v(300, 'light', (s) => {
    wood(s, 0, s.vary(330, 0.03), 0.9, 0.2);
    s.burst({ at: 0, dur: 0.05, type: 'bandpass', freq: 1700, to: 1100, q: 0.8, attack: 0.0008, peak: 0.8 });
    thud(s, 0, 140, 0.13, 0.8);
  }),
  block: v(260, 'works', (s) => {
    paper(s, 0, 0.08, 900, 2300, 0.8);
    wood(s, 0.07, 294, 0.8, 0.13);
  }, 2),
  // What it was struck with, over the blow itself.
  scorch: v(560, 'light', (s) => {
    flame(s, 0, 0.5, 140);
    embers(s, 0, 0.3, 10, 0.7);
  }, 2),
  douse: v(420, 'light', (s) => splash(s, 0, 0.34, 1900, 520, 1, 5), 2),
  zap: v(260, 'light', (s) => {
    s.burst({ at: 0, dur: 0.03, type: 'highpass', freq: 2600, attack: 0.0004, peak: 1.2 });
    s.grains({ at: 0, span: 0.2, count: 20, dur: [0.002, 0.006], freq: [1500, 6000], q: 2.2, db: [-12, -1], accel: 1.4 });
    s.tone({ type: 'sawtooth', freq: 900, to: 180, at: 0, dur: 0.12, attack: 0.001, peak: 0.25 });
    thud(s, 0, 190, 0.14, 0.6);
  }, 2),
  rustle: v(300, 'works', (s) => {
    crumple(s, 0, 0.24, 20, 1, 1500);
    paper(s, 0, 0.16, 3000, 1500, 0.5);
  }, 2),
  tear: v(260, 'light', (s) => {
    s.burst({ at: 0, dur: 0.16, type: 'bandpass', freq: s.vary(1500, 0.08), to: 4200, q: 1.5, attack: 0.002 });
    s.grains({ at: 0, span: 0.15, count: 26, dur: [0.002, 0.007], freq: [1500, 5200], q: 1.4, db: [-9, 0] });
  }, 2),
  chime: v(520, 'works', (s) => tines(s, ['F#5', 'B5', 'E6'], 0, 0.035, 0.36, 0.7), 1),
  clack: v(260, 'light', (s) => {
    struck(s, { at: 0, f: s.vary(620, 0.04), ring: 0.26, peak: 0.8, dull: 1.3 });
    wood(s, 0, 240, 0.7, 0.1);
  }, 2),
  // The burst where a blow of one of the vast lands: under `slam`, for half a second.
  ...(Object.fromEntries(Object.entries({
    fire: (s) => {
      flame(s, 0, 0.7, 82, 1.3);
      s.burst({ at: 0, dur: 0.5, type: 'lowpass', freq: 900, to: 180, q: 0.6, attack: 0.004, peak: 1.2 });
      embers(s, 0.02, 0.6, 24, 0.8);
    },
    rain: (s) => {
      splash(s, 0, 0.6, 1500, 300, 1.2, 9);
      s.burst({ at: 0, dur: 0.45, type: 'lowpass', freq: 520, to: 160, q: 0.6, attack: 0.004, peak: 1.4 });
      for (let i = 0; i < 5; i++) bubble(s, 0.28 + i * 0.07, s.between(420, 900), 0.2);
    },
    leaf: (s) => {
      crumple(s, 0, 0.55, 42, 1, 900);
      breath(s, 0, 0.6, 420, 1900, 1);
      creak(s, 0.04, 0.3, 90, 0.7);
    },
    sun: (s) => {
      tines(s, ['D4', 'F#4', 'A4', 'D5'], 0, 0.012, 0.8, 0.9);
      s.burst({ at: 0, dur: 0.5, type: 'bandpass', freq: 2600, to: 5200, q: 0.7, attack: 0.004, peak: 0.5 });
      s.brushed(note('D3'), 0, 0.6, 0.7);
    },
    moon: (s) => {
      for (const [name, peak] of [['D4', 1], ['A4', 0.7], ['E5', 0.4]] as const) glass(s, 0, note(name), 0.8, peak);
      breath(s, 0, 0.7, 1300, 240, 0.8);
    },
    brass: (s) => {
      struck(s, { at: 0, f: s.vary(147, 0.03), ring: 0.7, peak: 1, dull: 0.9 });
      struck(s, { at: 0.004, f: s.vary(392, 0.03), ring: 0.4, peak: 0.5, dull: 1.1 });
      for (let i = 0; i < 6; i++) wood(s, 0.09 + i * 0.055, s.vary(620, 0.05), 0.5 - i * 0.06, 0.04); // its wheels run on
    },
  } satisfies Record<Burst, (s: Synth) => void>).map(([of, draw]) => [`giant.${of}`, v(900, 'light', (s) => s.hall(0.6, 1500, -13, () => draw(s)), 1)]))),
  hush: v(480, 'works', (s) => breath(s, 0, 0.44, 1300, 360), 2),
  // ---- candles
  /** One of theirs goes out. */
  snuff: v(720, 'prize', (s) => {
    pinched(s, 0);
    s.burst({ at: 0, dur: 0.05, type: 'lowpass', freq: 700, attack: 0.001, peak: 0.9 });
    tines(s, ['A5', 'E5'], 0.03, 0.09, 0.5, 0.4);
  }, 2),
  /** One of yours: the same, and the room is darker by it. */
  hurt: v(1000, 'great', (s) => s.hall(0.75, 900, -11, () => {
    thud(s, 0, 98, 0.34);
    pinched(s, 0.01, 1.3);
    struck(s, { at: 0.012, f: note('Bb3'), ring: 0.5, peak: 0.35, dull: 1.5 });
    tine(s, 0.03, note('D4'), 0.8, 0.5);
  }), 2),
  /** The last flame of a side flares up; then nothing is heard until it goes. */
  flares: v(300, 'way', (s) => {
    flame(s, 0, 0.26, 210, 0.7);
    breath(s, 0, 0.2, 600, 1700, 0.35);
  }, 1),
  /** The last of theirs goes out: `snuff` an octave lower and alone, and the house is heard round it. */
  last: v(2100, 'ends', (s) => s.hall(1.3, 1300, -10, () => {
    pinched(s, 0, 1.1);
    thud(s, 0, 104, 0.26, 0.55);
    tines(s, ['A4', 'E4'], 0.05, 0.2, 1.3, 0.6);
    s.brushed(note('A2'), 0.05, 1.2, 0.3);
    breath(s, 0.16, 1.1, 900, 300, 0.28);
  }), 1),
  /** The last of yours: lower still, and what goes with it is the light of your half of the room. */
  lastOfYours: v(2500, 'ends', (s) => s.hall(1.6, 800, -9, () => {
    thud(s, 0, 80, 0.5, 1);
    pinched(s, 0.01, 1.2);
    struck(s, { at: 0.012, f: note('Bb2'), ring: 1, peak: 0.4, dull: 1.4 });
    tines(s, ['D4', 'Bb3'], 0.06, 0.26, 1.4, 0.6);
    s.brushed(note('G2'), 0.05, 1.5, 0.35);
    breath(s, 0.2, 1.5, 700, 210, 0.4);
  }), 1),
  relight: v(900, 'prize', (s) => {
    strike(s, 0);
    tines(s, ['D5', 'A5'], 0.17, 0.08, 0.6, 0.45);
  }, 2),
  // ---- the fallen
  /** It catches fire at its feet and burns up; what is left is a breath. */
  fall: v(1250, 'kills', (s) => {
    flame(s, 0, 0.62, 118);
    crumple(s, 0.02, 0.45, 20, 0.7, 600);
    embers(s, 0.05, 0.7, 20, 0.6);
    breath(s, 0.45, 0.6, 520, 1300, 0.28);
    glass(s, 0.62, note('E5'), 0.5, 0.08);
  }, 2),
  // ---- what charms do
  charm: v(820, 'works', (s) => {
    breath(s, 0, 0.5, 700, 2600, 0.4);
    tines(s, ['D5', 'E5', 'A5', 'B5'], 0.04, 0.06, 0.55, 0.55);
  }, 2),
  /** A picture is hung on its nail. */
  place: v(900, 'works', (s) => {
    paper(s, 0, 0.36, 700, 1900, 0.6);
    knock(s, 0.4, 1500, 0.8);
    wood(s, 0.4, 175, 1, 0.16);
    creak(s, 0.5, 0.26, 130, 0.35);
    tines(s, ['D4', 'A4'], 0.42, 0.04, 0.5, 0.3);
  }, 1),
  heal: v(760, 'works', (s) => {
    for (const [i, name] of (['D4', 'A4'] as const).entries()) s.brushed(note(name), i * 0.1, 0.5, 0.5);
    tine(s, 0.2, note('F#5'), 0.5, 0.35);
  }, 1),
  sleep: v(820, 'works', (s) => {
    tines(s, ['F#4', 'D4'], 0, 0.2, 0.55, 0.7);
    breath(s, 0.05, 0.6, 700, 300, 0.4);
  }, 1),
  hold: v(420, 'works', (s) => creak(s, 0, 0.34, 165), 2),
  burn: v(480, 'works', (s) => {
    flame(s, 0, 0.42, 165);
    embers(s, 0, 0.3, 7, 0.6);
  }, 2),
  rage: v(560, 'works', (s) => {
    flame(s, 0, 0.42, 120);
    s.brushed(note('D3'), 0, 0.42, 0.8);
  }, 1),
  power: v(520, 'works', (s) => tines(s, ['A4', 'E5'], 0, 0.07, 0.42, 0.8), 2),
  gulp: v(420, 'shown', (s) => {
    breath(s, 0, 0.24, 500, 1500, 0.7);
    s.tone({ type: 'triangle', freq: 330, to: 130, at: 0.2, dur: 0.16, attack: 0.006, peak: 1 });
  }, 2),
  // ---- the turn
  /** The little brass bell by your hand. */
  end: v(640, 'works', (s) => {
    bell(s, 0, 1174, 0.75, 0.7, 5);
    bell(s, 0.09, 1174 * 1.004, 0.55, 0.28, 6);
    knock(s, 0, 3400, 0.25, 0.006);
  }, 2),
  /** Yours: your candles stand up one after another, and the box plays two notes. */
  turn: v(950, 'yours', (s) => {
    for (let i = 0; i < 6; i++) breath(s, i * 0.05, 0.14, 500 + 90 * i, 1100 + 120 * i, 0.3);
    tines(s, ['D5', 'A5'], 0.06, 0.12, 0.62, 0.7);
  }, 1),
  /** Theirs: the same two teeth, the other way and lower, and a draught that lays your flames down. */
  theirs: v(950, 'theirs', (s) => {
    tines(s, ['A4', 'D4'], 0, 0.13, 0.6, 0.8);
    breath(s, 0, 0.5, 1100, 380, 0.4);
  }, 1),
  /** A match is struck, and one candle after another takes it. */
  begin: v(2300, 'great', (s) => s.hall(0.9, 1800, -14, () => {
    strike(s, 0, 0.9);
    for (let i = 0; i < 6; i++) flame(s, 0.2 + i * 0.075, 0.24, 190 + 12 * i, 0.35);
    tines(s, ['D4', 'A4', 'D5', 'F#5', 'A5'], 0.3, 0.13, 1, 0.42);
    s.brushed(note('D3'), 0.3, 1.2, 0.25);
  }), 1),
  // They are told 0.6 s after the last blow, and whoever lost goes down in it: 0.16 s, and those behind at 0.28 s.
  // The last page, to its picture: the lanterns are hung, each takes light 90 ms after the one before it, and at 0.6 s the theatre stands up.
  win: v(2600, 'great', (s) => s.hall(0.9, 2200, -13, () => {
    paper(s, 0, 0.14, 1500, 700, 0.6);
    crumple(s, 0.02, 0.22, 10, 0.3);
    for (const [i, name] of ([[0, 'D4'], [1, 'F#4'], [2, 'A4'], [4, 'D5'], [5, 'F#5'], [6, 'A5']] as const)) {
      const at = 0.27 + i * 0.09;
      s.burst({ at, dur: 0.13, type: 'bandpass', freq: 420, to: 1500, q: 0.8, attack: 0.03, peak: 0.4 });
      tine(s, at, note(name), 1, 0.5);
    }
    topple(s, 0.6, 0.45);
    for (const name of ['D3', 'A3', 'F#4']) s.brushed(note(name), 0.95, 1.1, 0.24);
    tine(s, 0.99, note('D6'), 0.9, 0.35);
  }), 1),
  loss: v(2600, 'great', (s) => s.hall(0.9, 900, -10, () => { // nobody lights them: they sway, and the music box runs down
    paper(s, 0, 0.14, 1500, 700, 0.7);
    crumple(s, 0.02, 0.22, 10, 0.35);
    pinched(s, 0.3, 0.22);
    topple(s, 0.6, 0.7);
    thud(s, 0.6, 88, 0.3, 0.5);
    breath(s, 0.5, 1.2, 800, 260, 0.35);
    for (const [name, at] of [['D4', 0.32], ['Bb3', 0.66], ['G3', 1.1], ['D3', 1.66]] as const) {
      tine(s, at, note(name), 0.8, 0.65);
      s.brushed(note(name) / 2, at, 0.6, 0.2);
    }
  }), 1),
};

/** Each thing that is thrown, by what it is made of. */
const OF: Partial<Record<Sprite, string>> = {
  ember: 'scorch', sun: 'scorch', rain: 'douse', drop: 'douse', wave: 'douse', bolt: 'zap',
  leaf: 'rustle', petal: 'rustle', thorn: 'rustle', root: 'rustle', feather: 'rustle', confetti: 'rustle',
  claws: 'tear', blade: 'tear', scythe: 'tear', lash: 'tear', jaw: 'tear', needle: 'tear',
  gear: 'clack', coin: 'clack', paw: 'clack',
  star: 'chime', note: 'chime', ring: 'chime', moon: 'hush', puff: 'hush', mask: 'hush', web: 'hush',
};
/** By the kind of a beat; what needs more than its kind is told in `hears`. */
const BY_KIND: Record<string, string> = {
  eat: 'eat', heal: 'heal', relight: 'relight', charm: 'charm', place: 'place', sleep: 'sleep', hold: 'hold', burn: 'burn',
  guard: 'block', rage: 'rage', power: 'power', home: 'back', back: 'hush', gone: 'hush', unlight: 'dim',
};

type Told = Moment<KinBoard>['beat'] & { id?: string; to?: string; who?: 'you' | 'foe'; n?: number; force?: number; on?: string | null; lights?: Light[]; comes?: boolean; how?: string; struck?: boolean; striker?: string; benched?: boolean; vast?: boolean; ends?: boolean; empty?: boolean; gone?: boolean; flames?: { n: number } };

/** Yours are heard a little to the left, where they stand, and theirs to the right. */
const SIDE = 0.35;
/** Theirs begins this long after what ended yours. */
const THEN_THEY = 0.2;
/** What a moment brings, and that the turn goes over in it, whatever made it go: the bell, an attack, the opening, a beat or the step itself. */
function hears(m: Moment<KinBoard>): Cue[] | undefined {
  const cues = brings(m), goes = m.is === 'beat' && m.before.turn_of !== 'foe' && m.after.turn_of === 'foe';
  return goes ? [...(cues ?? m.usual).filter((cue) => cue.voice !== 'theirs'), { voice: 'theirs', after: THEN_THEY }] : cues;
}
function brings({ is, beat, step, before, after, theirs, usual }: Moment<KinBoard>): Cue[] | undefined {
  if (is === 'move') return step.kind === 'play' && theirs ? [{ voice: 'play' }] : /* yours has been heard as it left the hand */ /^(open|lay|feed|eat|grow|attack|promote|step_back|play)$/.test(step.kind) ? [] : usual;
  if (!beat) return step.beats.length ? [] : undefined;
  const b = beat as NonNullable<Told>;
  const where = sideOf(after, b.to ?? b.id) ?? sideOf(before, b.to ?? b.id) ?? b.who ?? (theirs ? 'foe' : 'you');
  const pan = where === 'you' ? -SIDE : SIDE;
  const card: Card | undefined = b.id ? after.cards[b.id] ?? before.cards[b.id] : undefined;
  const notes = (from: number): Cue[] => (b.lights ?? []).slice(0, 4).map((light, i) => ({ voice: light, after: from + i * 0.08, pan }));
  switch (b.kind) {
    case 'draw': case 'take': case 'regain': {
      const came = Math.min(4, Math.max(1, Math.abs(after.you.hand_size - before.you.hand_size) + Math.abs(after.foe.hand_size - before.foe.hand_size)));
      return Array.from({ length: came }, (_, i) => ({ voice: 'draw', after: i * 0.07, gain: theirs ? -3 : 0 }));
    }
    case 'none': return Array.from({ length: Math.min(4, b.n ?? 1) }, (_, i) => ({ voice: 'draw', after: i * 0.06, gain: theirs ? -6 : -3 }));
    case 'swallow': return [{ voice: 'leap', pan }, { voice: 'tear', after: 0.25, gain: -2, pan }, { voice: 'gulp', after: 0.34, pan }];
    case 'lay': return [{ voice: 'lay', pan, touch: b.id, after: 0.17 }];
    case 'front': return [b.comes ? { voice: 'lay', pan, touch: b.id, after: 0.17 } : { voice: 'walk', pan }];
    case 'feed': return [{ voice: 'feed', pan }, ...notes(0.5)];
    case 'eat': return [{ voice: 'eat', pan }, ...notes(0.45)];
    case 'light': case 'dye': return notes(0.1);
    case 'grow': return [{ voice: b.benched ? (card?.size === 'vast' ? 'towers' : 'risen') : card?.size === 'vast' ? 'tower' : 'grow', pan: pan / 2 }];
    case 'shrink': return [{ voice: b.vast ? 'dwindle' : 'shrink', pan }];
    case 'blow': return [{ voice: 'leap', pan }, ...(b.on && !b.force ? [{ voice: 'blocked', after: 0.32, gain: -3, pan: -pan }] : [])]; // it does nothing: paper on paper
    case 'hurt': {
      const n = b.force ?? b.n ?? 1;
      if (!n) return [{ voice: 'blocked', pan }];
      const striker = b.struck ? before.cards[b.striker ?? ''] : undefined, burst = burstOf(striker, before.cards[striker?.form ?? '']);
      const of = burst && n >= 3 ? `giant.${burst}` : b.struck && b.how ? BLOWS[b.how]?.map((t) => (typeof t === 'string' ? undefined : t.sounds ?? OF[t.sprite])).find(Boolean) : undefined;
      return [{ voice: n >= 5 ? 'slam' : n >= 3 ? 'hit' : 'graze', gain: b.struck ? Math.min(2, (n % 2) * 1) : -3, pan }, ...(of ? [{ voice: of, gain: n >= 5 ? 2 : n >= 3 ? 0 : -3, pan }] : []),
        ...(!b.last && card?.form ? [{ voice: `answer.${card.size}.${callOf(card.form)}`, after: 0.1, gain: b.struck ? 0 : -2, pan }] : [])];
    }
    case 'fall': { // as the flames leave the wicks, and as they are there
      const { n = 0 } = b.flames ?? {};
      return [{ voice: 'fall', after: n ? 0.24 : 0, pan }, ...Array.from({ length: Math.min(3, n) }, (_, i) => ({ voice: where === 'you' ? 'hurt' : 'snuff', after: 0.05 + i * 0.09, gain: i ? -1.5 : 0, pan }))];
    }
    case 'candles': {
      if (b.gone) return [];
      const pan = b.who === 'you' ? -SIDE : SIDE, blown = b.empty ? 0.2 : 0; // a draught comes from where the deck lay
      const out = Array.from({ length: Math.min(3, b.n ?? 1) - (b.ends ? 1 : 0) }, (_, i) => ({ voice: b.who === 'you' ? 'hurt' : 'snuff', after: blown + i * 0.13, gain: i ? -1.5 : 0, pan }));
      return b.empty ? [{ voice: 'hush', gain: 2, pan }, ...out] : out; // the last of a side is heard as it goes (`lastFlames` in Fx.tsx)
    }
    default: return BY_KIND[b.kind] ? [{ voice: BY_KIND[b.kind], pan }] : undefined;
  }
}

/** Candles in a quiet house at night: they gutter and tick to both sides, a board gives, there is wind at the window. Once in a round
 * somebody goes by upstairs, and the shutter knocks. */
function house(s: Synth, ticks: number, creaks: number): void {
  s.air({ type: 'lowpass', freq: 400, q: 0.5, peak: 0.12, sways: { times: 3, by: 0.25 } });
  s.air({ type: 'bandpass', freq: 780, q: 0.8, peak: 0.05, sways: { times: 5, by: 0.45, moves: 0.25 } });
  for (const pan of [-0.7, 0.7]) s.from(pan, () => {
    s.air({ type: 'bandpass', freq: 1700, q: 0.5, peak: 0.012, sways: { times: 47, by: 0.5 } }); // the flames themselves
    s.strew(ticks, (at) => embers(s, at, s.between(0.02, 0.2), 1 + Math.floor(s.rng() * 3), s.between(0.1, 0.28)));
  });
  s.strew(creaks, (at, i) => s.from(i % 2 ? 0.8 : -0.5, () => creak(s, at, s.between(0.3, 0.6), s.between(70, 110), 0.12)));
  s.through([s.filter('lowpass', 420)], () => s.from(0.6, () => { for (let i = 0; i < 5; i++) thud(s, 9 + i * 0.62 + s.between(0, 0.06), 92, 0.16, 0.09 - 0.012 * i); }));
  s.from(-0.85, () => { for (const [at, peak] of [[24.3, 0.1], [24.62, 0.06], [25.5, 0.04]] as const) wood(s, at, 196, peak, 0.14); });
}
/** A tooth of the music box now and then, far off, never the same few in a row. */
const farBox = (s: Synth, names: readonly string[], peak: number): void =>
  s.hall(1.6, 1300, -7, () => s.strew(names.length, (at, i) => s.from(i % 2 ? 0.35 : -0.35, () => tine(s, at, note(names[i]), 1.8, peak * s.between(0.7, 1)))));

export default {
  voices,
  rooms: {
    night: { seconds: 37, level: -18, draw: (s) => {
      house(s, 15, 3);
      farBox(s, ['D5', 'A4', 'E5', 'B4', 'F#5'], 0.09);
    } },
    /** Over it when somebody has two candles left. */
    tight: { seconds: 43, level: -24, draw: (s) => {
      s.air({ type: 'bandpass', freq: 520, q: 1.6, peak: 0.09, sways: { times: 9, by: 0.45, moves: 0.4 } }); // the wind gets in
      s.strew(3, (at, i) => drone(s, at, note((['A3', 'Bb3', 'D3'] as const)[i]), 5, 0.03));
      s.strew(3, (at, i) => s.from(i % 2 ? 0.6 : -0.6, () => flame(s, at, 0.9, 120, 0.05))); // a flame lies down in it
    } },
    door: { seconds: 41, level: -18, draw: (s) => {
      house(s, 11, 2);
      farBox(s, ['A4', 'F#5', 'D5', 'B4', 'E5', 'A5', 'D4', 'F#4'], 0.12);
    } },
  },
  room: (at) => {
    if (at.page === 'end') return [at.won ? 'door' : 'night'];
    if (at.page !== 'match') return ['door'];
    const least = Math.min(at.board.you.candles, at.board.foe.candles);
    return least > 0 && least <= 2 ? ['night', 'tight'] : ['night']; // it lets go with the last flame
  },
  hears,
} satisfies Palette<KinBoard>;
