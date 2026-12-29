/** What the hall sounds like: iron, chain, motors and the arc of a weld. The materials are the frame's (`audio/stuff.ts`, out of the yard). */
import type { Cue, Palette, Rung, Voice } from '../../audio';
import type { Synth } from '../../audio/synth';
import { MODES, chain, creak, drone, embers, knock, scrape, struck, thud } from '../../audio/stuff';
import type { Clankers } from './types';

const v = (ms: number, level: Rung, draw: (s: Synth) => void, variants: 1 | 2 | 3 = 3): Voice => ({ ms, level, variants, draw });

/** Cast iron: a housing, a leg, a plate. The lower `f`, the larger. */
const iron = (s: Synth, at: number, f: number, ring: number, peak = 1) => struck(s, { at, f, ring, peak, modes: MODES.casting, dull: 0.95 });
/** A rail, a bolt, a tooth of a wheel. */
const steel = (s: Synth, at: number, f: number, ring: number, peak = 1) => struck(s, { at, f, ring, peak, modes: MODES.steel, dull: 1.1 });

/** An electric motor from `from` to `to` turns: its hum, the whine of its gears over it, and its brushes. */
function motor(s: Synth, at: number, dur: number, from: number, to: number, peak = 1, attack = 0.04): void {
  const parts = [[s.osc('sawtooth', from, at, dur, to), 'lowpass', 9, 0.8, 1], [s.osc('square', from * 5.02, at, dur, to * 5.02), 'bandpass', 11, 1.4, 0.4], [s.noise(at, dur), 'bandpass', 16, 1.6, 0.35]] as const;
  for (const [turns, kind, band, q, loud] of parts) {
    s.chain(turns, s.filter(kind, from * band, q, { to: to * band, at, until: at + dur }), s.swell(at, attack, dur * 0.4, dur * 0.6 - attack, peak * loud));
  }
}
/** The arc of a weld: a tearing hiss at the mains' beat, and what drops off it. */
function arc(s: Synth, at: number, dur: number, peak = 1): void {
  const tear = s.ctx.createGain(), deep = s.ctx.createGain();
  tear.gain.value = 0.5;
  deep.gain.value = 0.5;
  s.osc('sawtooth', s.vary(100, 0.03), at, dur).connect(deep).connect(tear.gain);
  s.chain(s.noise(at, dur), s.filter('bandpass', s.vary(2900, 0.1), 0.8), tear, s.swell(at, 0.006, dur * 0.5, dur * 0.45, peak));
  s.chain(s.osc('sawtooth', 100, at, dur), s.filter('bandpass', 620, 1.1), s.swell(at, 0.01, dur * 0.45, dur * 0.4, peak * 0.35));
  embers(s, at + dur * 0.3, dur * 1.1, 14, peak * 0.8);
}
/** Iron that comes apart: pieces of about `f`, thick at the start. */
function clatter(s: Synth, at: number, span: number, count: number, f: number, peak = 1): void {
  for (let i = 0; i < count; i++) {
    const u = i / count, t = at + span * u ** 1.4;
    iron(s, t, s.between(f, f * 3.4), s.between(0.07, 0.26), peak * s.between(0.35, 0.8) * (1 - 0.6 * u));
    knock(s, t, s.between(1100, 2600), 0.5 * peak * (1 - 0.6 * u), 0.012);
  }
}

/** How one hears the trolley run after `played` matches: so far from one tooth of its rail to the next, no sooner than after so many ms, and by so many
 * dB quieter. Under one's own hand it was heard 187 to 275 times a match, ten times as often as anything else, and louder than the lift and the drop
 * (a critic, 2026-12-24): now it says that it runs, and to whoever knows the hall hardly that. */
export const runsHeard = (played: number, theirs: boolean): { tooth: number; quick: number; gain: number } =>
  theirs ? (played < 2 ? { tooth: 88, quick: 110, gain: 0 } : { tooth: 260, quick: 300, gain: -5 })
    : played < 2 ? { tooth: 260, quick: 260, gain: -8 } : { tooth: 900, quick: 900, gain: -14 };

const voices = {
  // Under your hands.
  press: v(120, 'press', (s) => {
    knock(s, 0, 1300, 0.6, 0.02);
    iron(s, 0, s.vary(420, 0.03), 0.07, 0.8);
    s.tone({ type: 'triangle', freq: 250, to: 190, at: 0, dur: 0.08, attack: 0.004, peak: 0.6 });
    knock(s, 0.045, 1900, 0.3, 0.012);
  }),
  over: v(80, 'pointer', (s) => {
    s.tone({ type: 'triangle', freq: s.vary(880, 0.08), at: 0, dur: 0.06, attack: 0.005, peak: 0.6 });
    knock(s, 0, 2100, 0.3, 0.02);
  }),
  lift: v(260, 'lifted', (s) => {
    knock(s, 0, 1300, 0.9, 0.014);
    iron(s, 0, s.vary(430, 0.05), 0.09, 0.5);
    chain(s, 0.03, 0.17, 5, 0.7);
  }),
  aim: v(120, 'press', (s) => {
    steel(s, 0, s.vary(540, 0.03), 0.07, 0.8);
    knock(s, 0, 1700, 0.7);
  }),
  drop: v(130, 'lifted', (s) => { // the grip lets go; where it is set down says the rest
    knock(s, 0, 1300, 0.8, 0.024);
    steel(s, 0, s.vary(620, 0.04), 0.09, 0.6);
  }),
  play: v(260, 'way', (s) => { // it swings out
    s.burst({ at: 0, dur: 0.2, type: 'bandpass', freq: 420, to: 1300, q: 0.8, attack: 0.08 });
    chain(s, 0, 0.16, 4, 0.45);
  }),
  back: v(260, 'lifted', (s) => {
    chain(s, 0, 0.13, 4, 0.5);
    iron(s, 0.15, s.vary(390, 0.05), 0.08, 0.6);
    knock(s, 0.15, 1000, 0.7, 0.016);
  }),
  refuse: v(440, 'drawn', (s) => { // the hook has it, the chain jerks (0.15), and it is let fall back on the bench (0.29)
    knock(s, 0, 1300, 0.5, 0.016);
    iron(s, 0, 330, 0.06, 0.4);
    chain(s, 0.15, 0.07, 3, 0.55);
    for (const [at, f, k] of [[0.15, 232, 0.7], [0.29, 196, 1]] as const) {
      iron(s, at, f, 0.08, k);
      knock(s, at, 760, 0.8 * k, 0.018);
    }
  }, 2),
  draw: v(210, 'drawn', (s) => {
    scrape(s, 0, 0.09, 1500, 2300, 0.4);
    iron(s, 0.09, s.vary(470, 0.08), 0.09, 0.6);
    knock(s, 0.09, 1300, 0.8);
  }),
  // The crane and what it brings.
  chain: v(480, 'way', (s) => {
    motor(s, 0, 0.4, 92, 128, 0.35);
    chain(s, 0, 0.4, 9, 0.8);
  }),
  /** The lamp on its hook takes: a relay, and the hum of the filament. */
  lamp: v(300, 'way', (s) => {
    knock(s, 0, 1500, 0.9, 0.014);
    steel(s, 0, s.vary(660, 0.04), 0.09, 0.5);
    for (const [f, k] of [[100, 0.5], [401, 0.25]] as const) s.chain(s.osc('sawtooth', f, 0.01, 0.26), s.filter('bandpass', 760, 0.9), s.swell(0.01, 0.02, 0.09, 0.14, k));
  }, 2),
  /** One tooth of the brass dial on the bench, as it turns over. */
  dial: v(90, 'way', (s) => {
    steel(s, 0, s.vary(980, 0.02), 0.05, 0.7);
    knock(s, 0, 2100, 0.6, 0.012);
    s.tone({ type: 'triangle', freq: 330, to: 262, at: 0, dur: 0.05, attack: 0.002, peak: 0.5 });
  }),
  /** Parts that lie in the yard are drawn over the concrete into their line, and stop there. */
  slides: v(460, 'drawn', (s) => {
    scrape(s, 0, 0.3, 700, 1050, 0.45);
    s.burst({ at: 0, dur: 0.34, type: 'bandpass', freq: 420, to: 300, q: 0.7, attack: 0.09, peak: 0.9 });
    for (const [at, k] of [[0.27, 0.6], [0.33, 1]] as const) {
      iron(s, at, s.vary(380, 0.1), 0.09, 0.6 * k);
      knock(s, at, 1300, 0.7 * k, 0.014);
    }
  }),
  tick: v(70, 'pointer', (s) => {
    s.tone({ type: 'triangle', freq: s.vary(560, 0.06), at: 0, dur: 0.05, attack: 0.003, peak: 0.7 });
    knock(s, 0, 1700, 0.5, 0.016);
  }),
  weld: v(640, 'shown', (s) => {
    iron(s, 0, s.vary(300, 0.05), 0.12, 0.6);
    knock(s, 0, 1400, 0.8, 0.016);
    arc(s, 0.025, s.between(0.26, 0.34), 0.9);
  }),
  thud: v(420, 'shown', (s) => {
    thud(s, 0, s.vary(112, 0.06), 0.2);
    iron(s, 0, s.vary(205, 0.05), 0.16, 0.6);
    iron(s, 0.085, s.vary(290, 0.06), 0.1, 0.3); // the other foot
    chain(s, 0.1, 0.18, 4, 0.25);
  }),
  clunk: v(620, 'works', (s) => {
    thud(s, 0, 120, 0.14, 0.8);
    iron(s, 0, 240, 0.2, 0.6);
    for (let i = 0; i < 6; i++) steel(s, 0.14 + i * 0.062, s.vary(690, 0.03), 0.05, 0.4 - i * 0.035);
  }, 1),
  spark: v(480, 'works', (s) => { // a program runs: relays, one after another, and the current they let through
    for (let i = 0; i < 6; i++) knock(s, i * 0.036 + s.between(0, 0.012), s.between(1500, 2900), 0.8 - i * 0.07, 0.008);
    s.chain(s.osc('square', 196, 0.2, 0.22, 392), s.filter('bandpass', 1100, 1), s.swell(0.2, 0.02, 0.1, 0.1, 0.45));
    embers(s, 0.2, 0.2, 9, 0.7);
  }, 2),
  rev: v(620, 'works', (s) => {
    motor(s, 0, 0.56, s.vary(62, 0.05), s.vary(118, 0.05), 1, 0.05);
    iron(s, 0, 260, 0.08, 0.4);
  }),
  roar: v(1500, 'great', (s) => s.hall(0.9, 1400, -12, () => { // one engine for the whole hall: it catches, comes up to all it has, and is let go
    thud(s, 0, 96, 0.22, 0.7);
    for (const [k, peak] of [[1, 1], [1.007, 0.8], [0.5, 0.75]] as const) {
      motor(s, 0.02, 0.62, 44 * k, 138 * k, peak, 0.05);
      motor(s, 0.6, 0.62, 138 * k, 52 * k, peak * 0.7, 0.02);
    }
    s.burst({ at: 0.04, dur: 0.7, type: 'lowpass', freq: 260, to: 1300, q: 0.7, attack: 0.3, peak: 0.6 });
    chain(s, 0.3, 0.6, 9, 0.35);
  }), 2),
  // Blows.
  wind: v(260, 'way', (s) => {
    motor(s, 0, 0.2, s.vary(84, 0.06), s.vary(150, 0.05), 0.9, 0.02);
    s.burst({ at: 0.05, dur: 0.16, type: 'bandpass', freq: 700, to: 1700, q: 0.8, attack: 0.09, peak: 0.7 });
  }),
  scrap: v(230, 'way', (s) => { // a handful of bolts leaves the workshop
    s.burst({ at: 0, dur: 0.18, type: 'bandpass', freq: 600, to: 1500, q: 0.8, attack: 0.05, peak: 0.8 });
    for (let i = 0; i < 7; i++) steel(s, 0.01 + i * 0.022 + s.between(0, 0.012), s.between(900, 2300), s.between(0.03, 0.06), s.between(0.25, 0.6));
  }),
  spray: v(230, 'way', (s) => { // the sprinkler: water under pressure, and drops that fly off it
    s.burst({ at: 0, dur: 0.19, type: 'bandpass', freq: 3200, to: 1900, q: 0.6, attack: 0.012, peak: 1 });
    s.grains({ at: 0.03, span: 0.17, count: 22, dur: [0.004, 0.014], freq: [1400, 4600], q: 2.5, db: [-14, -3] });
  }),
  graze: v(280, 'light', (s) => {
    iron(s, 0, s.vary(470, 0.07), 0.2, 0.8);
    knock(s, 0, 1900, 0.8, 0.016);
    thud(s, 0, 160, 0.14, 1);
  }),
  hit: v(520, 'blow', (s) => s.hall(0.45, 1500, -15, () => {
    thud(s, 0, 118, 0.22, 1.2);
    iron(s, 0, s.vary(246, 0.06), 0.34, 0.9);
    s.burst({ at: 0, dur: 0.07, type: 'bandpass', freq: s.vary(1500, 0.08), to: 600, q: 0.7, attack: 0.0006, peak: 1.3 });
    embers(s, 0.02, 0.2, 7, 0.4);
  })),
  slam: v(1000, 'great', (s) => s.hall(0.8, 1600, -13, () => {
    thud(s, 0, 90, 0.34);
    iron(s, 0, s.vary(168, 0.05), 0.42, 1.1);
    s.burst({ at: 0, dur: 0.12, type: 'bandpass', freq: 1200, to: 420, q: 0.6, attack: 0.0006, peak: 2.2 });
    clatter(s, 0.07, 0.32, 5, 340, 0.35);
  }), 2),
  gun: v(560, 'blow', (s) => s.hall(0.8, 1900, -8, () => {
    s.burst({ at: 0, dur: 0.05, type: 'highpass', freq: 1500, attack: 0.0004, peak: 1.3 });
    s.burst({ at: 0, dur: 0.16, type: 'bandpass', freq: 900, to: 260, q: 0.6, attack: 0.0006, peak: 2.4 });
    thud(s, 0, 116, 0.18, 0.9);
    steel(s, 0.1, s.vary(1050, 0.05), 0.07, 0.25); // the shell drops out
  })),
  mortar: v(480, 'blow', (s) => s.hall(0.7, 1200, -9, () => {
    s.tone({ type: 'triangle', freq: 330, to: 120, at: 0, dur: 0.24, attack: 0.003, peak: 1 });
    thud(s, 0, 108, 0.2, 0.9);
    s.burst({ at: 0, dur: 0.24, type: 'bandpass', freq: 480, to: 900, q: 1.2, attack: 0.004, peak: 1.1 });
  }), 2),
  saw: v(560, 'blow', (s) => {
    motor(s, 0, 0.42, s.vary(172, 0.04), 138, 0.7, 0.01);
    scrape(s, 0, 0.36, 1900, 1300, 0.7);
    embers(s, 0, 0.36, 24, 0.7);
  }, 2),
  zap: v(420, 'light', (s) => {
    arc(s, 0, 0.22, 0.9);
    for (let i = 0; i < 4; i++) s.tone({ type: 'square', freq: s.between(260, 520), at: i * 0.05, dur: 0.035, peak: 0.25 });
  }, 2),
  hull: v(900, 'prize', (s) => s.hall(0.7, 1300, -12, () => { // their workshop: a great box of sheet iron
    thud(s, 0, 100, 0.26);
    iron(s, 0, s.vary(196, 0.04), 0.5, 1);
    s.burst({ at: 0, dur: 0.1, type: 'bandpass', freq: 1100, to: 420, q: 0.6, attack: 0.0008, peak: 1.7 });
    clatter(s, 0.1, 0.3, 4, 420, 0.3);
  }), 2),
  hurt: v(1000, 'great', (s) => s.hall(0.7, 1000, -11, () => { // yours: nearer, lower, and all that lies on the bench jumps
    thud(s, 0, 94, 0.36, 1.1);
    iron(s, 0, s.vary(150, 0.04), 0.46, 0.9);
    s.burst({ at: 0, dur: 0.16, type: 'bandpass', freq: 620, to: 330, q: 0.6, attack: 0.001, peak: 2 });
    clatter(s, 0.09, 0.36, 7, 560, 0.32);
    chain(s, 0.12, 0.3, 5, 0.25);
  }), 2),
  clank: v(420, 'works', (s) => {
    for (const [at, k] of [[0, 1], [s.between(0.1, 0.13), 0.55], [s.between(0.19, 0.22), 0.3]] as const) {
      iron(s, at, s.vary(400, 0.12), 0.15 * k + 0.05, 0.9 * k);
      knock(s, at, 1700, 0.8 * k, 0.012);
    }
  }),
  fall: v(1000, 'kills', (s) => s.hall(0.5, 1500, -15, () => {
    motor(s, 0, 0.34, 170, 52, 0.5, 0.005);
    thud(s, 0.13, 112, 0.2, 0.9);
    clatter(s, 0.05, 0.55, 11, 230, 0.8);
  }), 2),
  dies: v(2300, 'ends', (s) => s.hall(1.1, 1200, -11, () => { // all its motors run down, and it comes down
    motor(s, 0, 1.3, 230, 40, 0.8, 0.02);
    for (const [at, f] of [[0.05, 116], [0.24, 104], [0.5, 84]] as const) thud(s, at, f, 0.32, 0.9);
    clatter(s, 0.05, 1.1, 18, 170, 0.8);
    creak(s, 0.6, 0.5, 120, 0.5);
    chain(s, 0.8, 0.6, 8, 0.4);
  }), 1),
  block: v(300, 'works', (s) => {
    thud(s, 0, 136, 0.14, 0.8);
    iron(s, 0, s.vary(236, 0.04), 0.2, 0.9);
    knock(s, 0, 1200, 0.9, 0.016);
  }),
  heal: v(520, 'works', (s) => {
    for (let i = 0; i < 5; i++) steel(s, i * 0.052, 520 * 1.07 ** i, 0.06, 0.6);
    iron(s, 0.3, 392, 0.16, 0.7);
  }, 1),
  // The shift.
  end: v(380, 'works', (s) => { // the big lever
    thud(s, 0, 132, 0.12, 0.8);
    iron(s, 0, 220, 0.18, 0.8);
    motor(s, 0.02, 0.26, 120, 58, 0.35, 0.01);
  }, 2),
  turn: v(620, 'yours', (s) => { // two strokes on a rail, and the lamps catch
    for (const [at, f, k] of [[0, 587, 0.8], [0.13, 880, 1]] as const) {
      steel(s, at, f, 0.5, k);
      knock(s, at, f * 3, 0.5 * k);
    }
    s.chain(s.osc('sawtooth', 100, 0.1, 0.36), s.filter('bandpass', 700, 1.2), s.swell(0.1, 0.01, 0.12, 0.2, 0.18));
  }, 1),
  theirs: v(560, 'theirs', (s) => { // the same rail, struck the other way: down
    for (const [at, f, k] of [[0, 440, 0.8], [0.13, 294, 1]] as const) {
      steel(s, at, f, 0.42, k);
      knock(s, at, f * 3, 0.5 * k);
    }
  }, 1),
  dealt: v(230, 'drawn', (s) => { // one of the first hand is put down on the bench
    scrape(s, 0, 0.05, 1500, 2300, 0.3);
    iron(s, 0.05, s.between(330, 620), 0.09, 0.7);
    knock(s, 0.05, s.between(900, 1500), 0.8, 0.014);
  }),
  begin: v(1700, 'great', (s) => s.hall(1, 1500, -13, () => {
    thud(s, 0, 110, 0.2, 0.8);
    iron(s, 0, 220, 0.3, 0.7);
    motor(s, 0.06, 1, 40, 124, 0.7, 0.2);
    chain(s, 0.3, 0.5, 7, 0.35);
  }), 1),
  // The last page, to its picture: the container is down at 0.25 s, the lamps over it catch at 0.4 and 0.6, and who struck last lands on it at 0.76.
  win: v(2300, 'great', (s) => s.hall(0.9, 1900, -12, () => {
    motor(s, 0, 0.27, 147, 73, 0.5, 0.02);
    for (const [at, f] of [[0.25, 294], [0.42, 370], [0.59, 440], [0.76, 587]] as const) {
      steel(s, at, f, 0.9, 0.8);
      knock(s, at, f * 4, 0.5);
    }
    steel(s, 0.76, 294, 1.2, 0.5);
    motor(s, 0.7, 0.9, 73, 147, 0.3, 0.2);
  }), 1),
  loss: v(2400, 'great', (s) => s.hall(0.9, 900, -11, () => { // the lamps stay dark, and what is left of the chains swings
    motor(s, 0, 0.27, 116, 52, 0.7, 0.01); // it is let down, and too fast
    chain(s, 0, 0.22, 5, 0.4);
    for (const [at, f] of [[0.25, 233], [0.76, 175]] as const) steel(s, at, f, 0.9, 0.7);
    motor(s, 0.25, 1.4, 147, 34, 0.7, 0.03);
    for (const [i, at] of [0.45, 0.95, 1.4].entries()) chain(s, at, 0.24, 3, 0.36 - i * 0.09);
  }), 1),
};

/** The blows, the falls and what is welded are heard where they are seen (`Smash.tsx`, `Floor.tsx`, `Crane.tsx`). */
const SEEN = /^(clash|blow|shot|off|break|repair)$/;
const MOVES: Record<string, Cue[] | null> = {
  weld: null, yard: null, climb: null, build: null, down: null, fight: null, hold: null,
  send_all: [{ voice: 'rev' }, { voice: 'rev', after: 0.13, gain: -3 }],
  'back under': [{ voice: 'back' }], keep: null,
  run: [{ voice: 'spark' }], act: [{ voice: 'spark' }], 'set up': [{ voice: 'clunk', after: 0.12 }],
};

export default {
  voices,
  rooms: {
    /** Daylight in a machine hall: air in the roof, and far off somebody who works; a crane sets off, steam is let go. */
    hall: {
      seconds: 38, level: -18, draw(s) {
        s.air({ type: 'lowpass', freq: 420, q: 0.5, peak: 0.2, sways: { times: 3, by: 0.25 } });
        s.air({ type: 'bandpass', freq: 640, q: 1.1, peak: 0.064, sways: { times: 7, by: 0.5, moves: 0.15 } });
        s.through([s.filter('lowpass', 900)], () => { for (const [at, dur, pan] of [[6.5, 2.6, 0.7], [23, 3.4, -0.6]] as const) s.from(pan, () => motor(s, at, dur, 58, 74, 0.13, 0.5)); });
        s.strew(5, (at, i) => s.from(i % 2 ? 0.6 : -0.7, () => { // a far hammer: two strokes, or three
          const f = s.between(620, 900);
          for (let k = 0; k < 2 + (i % 2); k++) s.through([s.filter('lowpass', 1500)], () => steel(s, at + k * s.between(0.36, 0.42), f, 0.5, 0.12 - k * 0.02));
        }));
        s.strew(2, (at) => s.from(s.between(-0.5, 0.5), () => chain(s, at, 0.9, 6, 0.05)));
        s.strew(2, (at) => s.from(0.8, () => s.burst({ at, dur: 1.3, type: 'bandpass', freq: 1500, to: 800, q: 0.7, attack: 0.3, peak: 0.1 })));
      },
    },
    /** When one of the workshops is nearly down: under all of it a press that beats, stops and beats again, and iron that gives. */
    press: {
      seconds: 43, level: -23, draw(s) {
        s.air({ type: 'bandpass', freq: 260, q: 0.7, peak: 0.42, sways: { times: 5, by: 0.3, moves: 0.3 } });
        s.strew(4, (from, i) => {
          for (let k = 0, at = from; k < 3 + (i % 2); k++, at += s.between(1.05, 1.5)) {
            thud(s, at, 98, 0.24, k ? 0.11 : 0.15);
            s.burst({ at: at + 0.42, dur: 0.5, type: 'bandpass', freq: 900, to: 500, q: 0.8, attack: 0.18, peak: 0.07 });
          }
        });
        s.strew(3, (at, i) => drone(s, at, [73.4, 82.4, 69.3][i], 5, 0.1, 420));
        s.strew(4, (at) => s.from(s.between(-0.7, 0.7), () => creak(s, at, 0.5, 130, 0.1)));
      },
    },
    /** The hall after the shift. */
    after: {
      seconds: 36, level: -19, draw(s) {
        s.air({ type: 'lowpass', freq: 330, q: 0.5, peak: 0.25, sways: { times: 2, by: 0.3 } });
        s.strew(4, (at) => s.from(s.between(-0.7, 0.7), () => steel(s, at, s.between(900, 1500), 0.35, 0.05))); // iron that cools
        s.strew(2, (at) => s.from(s.between(-0.5, 0.5), () => chain(s, at, 1, 5, 0.05)));
      },
    },
  },
  room(at) {
    if (at.page === 'end') return ['after'];
    if (at.page !== 'match') return ['hall'];
    const { you, foe, overtime } = at.board;
    return Math.min(you.workshop, foe.workshop) <= 9 || overtime.turns_until <= 1 ? ['hall', 'press'] : ['hall'];
  },
  hears(m) {
    // One after another they set out: each motor comes in a little higher over the last; one that is called back runs down.
    const sent = (m.step.board.attack?.lanes.length ?? 1) - 1;
    if (m.is === 'move' && m.step.kind === 'send') return [{ voice: 'rev', pitch: Math.min(8, sent * 0.8), gain: Math.min(2, sent * 0.3 - 1) }];
    if (m.is === 'move' && m.step.kind === 'back') return [{ voice: 'rev', pitch: -6, gain: -5 }];
    if (m.is === 'move' && m.step.kind === 'run' && m.theirs) return null; // once it has been read (`Crane.tsx`)
    if (m.is === 'move') return m.step.kind in MOVES ? MOVES[m.step.kind] : m.theirs && m.step.kind === 'end' ? null : undefined; // your turn rings at once
    if (m.beat ? SEEN.test(m.beat.kind) : /^(weld|yard|climb|build|down|send|send_all|back|fight|block)$/.test(m.step.kind)) return m.usual.filter((cue) => cue.voice === 'draw');
    return m.beat || !/^(run|act|pick)$/.test(m.step.kind) ? undefined : m.usual.filter((cue) => !/^(graze|hit|slam|hurt|heal)$/.test(cue.voice)); // it hits nobody when no beat says so
  },
} satisfies Palette<Clankers>;
