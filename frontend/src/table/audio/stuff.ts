/**
 * What things are made of: strokes to draw a voice with, each at a moment and as strong as `peak` says. Copied from the
 * roguelikes' yard, where the owner has heard them (`origin/main:yard/games/{mothlight,last-train,beast}`, their `audio/`).
 */
import type { Synth } from './synth';

const LETTERS: Readonly<Record<string, number>> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** A note's pitch by its name: "A4", "F#5", "Bb3". */
export function note(name: string): number {
  const [, letter, sign, octave] = /^([A-G])([#b]?)(-?\d)$/.exec(name) ?? [];
  if (!letter) throw new Error(`no note ${name}`);
  return 440 * 2 ** ((12 * (Number(octave) + 1) + LETTERS[letter] + (sign === '#' ? 1 : sign === 'b' ? -1 : 0) - 69) / 12);
}

/** How the partials of a thing lie over its lowest. */
export const MODES = {
  bar: [1, 2.756, 5.404], // a latch, a pin, a plank
  casting: [1, 1.52, 2.17, 2.83, 3.94, 5.3], // an anvil, a hull, a pot
  steel: [1, 2.76, 5.4, 8.93], // a blade, a rail
  glass: [1, 2.32, 4.25, 6.63],
  bell: [0.5, 1, 1.189, 1.5, 2, 2.52, 3.01, 4.1],
} as const;
/** Something struck. `ring`: how long its lowest rings, s; `dull`: near 1 it is bright, near 2 dull (wood). */
export function struck(s: Synth, o: { at: number; f: number; peak?: number; ring: number; modes?: readonly number[]; dull?: number }): void {
  s.modal(o.at, (o.modes ?? MODES.casting).map((m) => ({ f: s.vary(o.f * m, 0.02), decay: o.ring * m ** -0.55, amp: (o.peak ?? 1) * m ** -(o.dull ?? 1.1) })));
}

/** What a place hums, if it has to: a note that comes up out of nothing and goes again, never one that stands. Two strings a hair apart, dark over `dark` Hz. */
export function drone(s: Synth, at: number, f: number, dur: number, peak = 1, dark = 700): void {
  for (const off of [1, 1.0045]) s.chain(s.osc('triangle', f * off, at, dur), s.filter('lowpass', dark), s.swell(at, dur * 0.45, dur * 0.08, dur * 0.45, 0.5 * peak));
}

/** The knock of a contact itself: a few milliseconds that say what is hard and what is soft (`freq`). */
export const knock = (s: Synth, at: number, freq: number, peak = 1, dur = 0.012): void =>
  s.burst({ at, dur, type: 'bandpass', freq: s.vary(freq, 0.06), q: 0.9, attack: 0.0005, peak });

const ROUND = Float32Array.from({ length: 1025 }, (_, i) => Math.tanh(2.6 * (i / 512 - 1)) / Math.tanh(2.6));
/** Weight: a low note that stays a moment and falls, driven until its overtones say it on a laptop too, with a knuckle of noise at its front. `f` 80 (huge) to 160 (a fist). */
export function thud(s: Synth, at: number, f: number, dur: number, peak = 1): void {
  const drive = s.ctx.createWaveShaper();
  drive.curve = ROUND;
  const out = s.ctx.createGain();
  out.gain.value = 0.55 * peak;
  s.through([drive, out], () => {
    s.tone({ type: 'sine', freq: s.vary(f, 0.04), to: f * 0.55, at, dur: dur * 1.3, hold: dur * 0.2, attack: 0.002, peak: 0.6 });
    s.tone({ type: 'triangle', freq: f * 2.6, to: f * 1.7, at, dur: dur * 0.85, hold: dur * 0.12, attack: 0.002, peak: 0.52 });
    s.tone({ type: 'triangle', freq: f * 4.7, to: f * 3.1, at, dur: dur * 0.65, hold: dur * 0.08, attack: 0.002, peak: 0.42 });
  });
  s.burst({ at, dur: Math.min(0.07, dur * 0.4), type: 'bandpass', freq: Math.max(380, f * 4.4), q: 0.6, attack: 0.001, peak: 1.3 * peak });
}

/** Paper: a card's edge through the air, its band moving. */
export const paper = (s: Synth, at: number, dur: number, from: number, to: number, peak = 1): void =>
  s.burst({ at, dur, type: 'bandpass', freq: s.vary(from, 0.07), to: s.vary(to, 0.07), q: 0.9, attack: dur * 0.3, peak });
/** A card laid flat on wood, `body` how deep the table is. */
export function slap(s: Synth, at: number, body: number, peak = 1): void {
  s.burst({ at, dur: 0.03, type: 'lowpass', freq: s.vary(3200, 0.08), q: 0.8, attack: 0.0008, peak });
  s.burst({ at, dur: 0.012, type: 'highpass', freq: 2500, attack: 0.0005, peak: 0.5 * peak });
  s.tone({ type: 'sine', freq: s.vary(body, 0.05), to: body * 0.75, at, dur: 0.11, peak: 0.9 * peak, attack: 0.002 });
}
/** Wood: a block, a board, a mallet's bar. */
export function wood(s: Synth, at: number, f: number, peak = 1, ring = 0.11): void {
  struck(s, { at, f, peak: 0.8 * peak, ring, modes: MODES.bar, dull: 1.3 });
  knock(s, at, f * 4, 0.5 * peak, 0.01);
}
/** Glass touched: a round note with a glint that is gone at once. */
export function glass(s: Synth, at: number, f: number, ring: number, peak = 1): void {
  s.modal(at, [
    { f, decay: ring, amp: 0.52 * peak }, { f: f + 2.6, decay: ring * 0.9, amp: 0.3 * peak }, { f: f * 2.32, decay: ring * 0.42, amp: 0.26 * peak },
    { f: f * 4.25, decay: ring * 0.2, amp: 0.17 * peak }, { f: Math.min(9000, f * 6.63), decay: ring * 0.09, amp: 0.12 * peak },
  ]);
  knock(s, at, 3400, 0.4 * peak, 0.009);
}
/** Glass, stone or ice that breaks: `count` pieces of about `f` over `span`, thick at the start. */
export function shatter(s: Synth, at: number, span: number, count: number, f: number, peak = 1): void {
  s.burst({ at, dur: 0.05, type: 'highpass', freq: f, q: 0.7, attack: 0.0006, peak: 0.7 * peak });
  for (let i = 0; i < count; i++) {
    const t = at + span * (i / count) ** 1.8;
    s.modal(t, [{ f: s.between(f, f * 3.2), decay: s.between(0.03, 0.14), amp: peak * 0.4 * (1 - 0.7 * (i / count)) }]);
  }
}
/** A flame taking: a breath drawn in, a soft thud of air, and the flutter after it. */
export function flame(s: Synth, at: number, dur: number, body: number, peak = 1): void {
  s.burst({ at, dur: dur * 0.9, type: 'bandpass', freq: 330, to: 1000, q: 0.7, attack: dur * 0.18, peak: 1.1 * peak });
  s.tone({ type: 'sine', freq: body * 1.25, to: body * 0.7, at: at + dur * 0.06, dur: dur * 0.55, attack: 0.018, peak: 0.4 * peak });
  const from = at + dur * 0.12, flutter = s.ctx.createGain(), depth = s.ctx.createGain();
  depth.gain.value = 0.4;
  flutter.gain.value = 0.6;
  s.osc('triangle', s.vary(15, 0.15), at, dur, 8).connect(depth).connect(flutter.gain);
  s.chain(s.noise(from, dur * 0.88), s.filter('lowpass', 1500, 0.7, { to: 420, at: from, until: at + dur }), flutter, s.env(from, dur * 0.1, dur * 0.85, 0.5 * peak));
}
/** Embers, sparks: small dry cracks, crowded at the start. */
export function embers(s: Synth, at: number, span: number, count: number, peak = 1): void {
  const loud = 20 * Math.log10(peak);
  s.grains({ at, span, count, dur: [0.002, 0.009], freq: [900, 3400], q: 1.3, db: [loud - 16, loud - 3], accel: 1.5 });
}
/** One bubble: a small round note that rises as it closes. */
export const bubble = (s: Synth, at: number, f: number, peak: number): void =>
  s.tone({ type: 'sine', freq: f, to: f * s.between(1.3, 1.9), at, dur: s.between(0.03, 0.07), attack: 0.004, peak });
/** Water: a dull slap whose band falls from `from` to `to`, and a few bubbles closing over it. */
export function splash(s: Synth, at: number, dur: number, from: number, to: number, peak = 1, bubbles = 4): void {
  s.burst({ at, dur, type: 'bandpass', freq: s.vary(from, 0.08), to: s.vary(to, 0.08), q: 0.9, attack: Math.min(0.03, dur * 0.12), peak });
  s.burst({ at, dur: dur * 0.7, type: 'lowpass', freq: to * 1.1, q: 0.6, attack: 0.006, peak: peak * 0.6 });
  for (let i = 0; i < bubbles; i++) bubble(s, at + dur * s.between(0.2, 0.85), s.between(320, 1100), peak * s.between(0.08, 0.2));
}
/** Metal dragged on metal, rough. */
export function scrape(s: Synth, at: number, dur: number, from: number, to: number, peak = 1): void {
  const loud = 20 * Math.log10(peak);
  s.burst({ at, dur, type: 'bandpass', freq: s.vary(from, 0.06), to: s.vary(to, 0.06), q: 4, attack: Math.min(0.004, dur * 0.1), peak });
  s.grains({ at, span: dur, count: Math.round(dur * 90), dur: [0.002, 0.006], freq: [from * 1.5, to * 2.5], q: 3, db: [loud - 18, loud - 8] });
}
/** Links of iron falling one on the other. */
export function chain(s: Synth, at: number, span: number, links: number, peak = 1): void {
  for (let i = 0; i < links; i++) {
    const t = at + (span * (i + (i ? s.between(-0.3, 0.3) : 0))) / links;
    struck(s, { at: t, f: s.between(1500, 2600), peak: peak * s.between(0.25, 0.6), ring: s.between(0.04, 0.12), modes: MODES.steel, dull: 0.8 });
    knock(s, t, 3000, 0.3 * peak, 0.006);
  }
}
/** Wood or rope under strain: a dry creak, its cracks closer and closer. */
export function creak(s: Synth, at: number, dur: number, f: number, peak = 1): void {
  s.through([s.filter('bandpass', f * 8, 2.5)], () => {
    let t = at;
    for (let gap = 0.05; t < at + dur; gap = Math.max(0.012, gap * 0.9)) {
      s.burst({ at: t, dur: 0.012, type: 'bandpass', freq: s.vary(f * 7, 0.2), q: 1.5, attack: 0.0008, peak: peak * s.between(0.5, 1) });
      t += s.vary(gap, 0.3);
    }
  });
}
/** A bell. `dark`: dB taken from each higher octave, as distance and water do. */
export function bell(s: Synth, at: number, f: number, ring: number, peak = 1, dark = 0): void {
  const [long, loud] = [[1, 0.72, 0.55, 0.35, 0.42, 0.2, 0.16, 0.08], [0.5, 0.75, 0.5, 0.22, 0.55, 0.16, 0.14, 0.1]];
  s.modal(at, MODES.bell.map((m, i) => ({ f: f * m, decay: ring * long[i], amp: loud[i] * peak * 10 ** ((-dark * Math.max(0, Math.log2(m))) / 20) })));
  s.burst({ at, dur: 0.02, type: 'bandpass', freq: f * 3, q: 0.8, attack: 0.001, peak: peak * 0.18 * 10 ** (-dark / 20) });
}
