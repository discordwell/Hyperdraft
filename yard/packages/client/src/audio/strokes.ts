// What this city's sounds are made of: paper and card, wood, iron, glass, a coat, a breath, a heel, and the room they are
// struck in. Each stroke is drawn with the shell's seeded synth (packages/shell/src/audio/synth.ts); sounds/ puts them
// together.
//
// owner 2026-12-02, BRIEF §5: sound effects are synthesized; no samples are downloaded.

import type { Synth } from "../../../shell/src/audio/synth.ts";

/** The same synth with its strokes going into `to`, which the caller has led on to where they are heard. */
export const into = (s: Synth, to: AudioNode): Synth => Object.create(s, { out: { value: to } }) as Synth;

/** The synth with its strokes at `level`. */
export function at(s: Synth, level: number): Synth {
  const g = s.ctx.createGain();
  g.gain.value = level;
  g.connect(s.out);
  return into(s, g);
}

/** The strokes pushed together until they thicken: what makes several struck at once one blow. */
export function pressed(s: Synth, drive: number): Synth {
  const w = s.ctx.createWaveShaper();
  const norm = Math.tanh(drive);
  w.curve = Float32Array.from({ length: 2049 }, (_, i) => Math.tanh(((i - 1024) / 1024) * drive) / norm);
  w.connect(s.out);
  return into(s, w);
}

export type Room = {
  /** How long it rings, s, to -60 dB. */
  readonly long: number;
  /** How much of it is heard beside the stroke itself. */
  readonly wet: number;
  /** How bright its first echoes are, Hz; it darkens from there. */
  readonly bright: number;
  /** How far its nearest walls are, s. */
  readonly near?: number;
  /** Under this its walls give nothing back, Hz: a boom that rings on is mud. */
  readonly thin?: number;
};

/** The strokes in a room of stone: a few walls answer, and then all of them at once, darker the longer it goes on. */
export function room(s: Synth, r: Room): Synth {
  const { ctx } = s, rate = ctx.sampleRate, near = r.near ?? 0.011;
  const n = Math.ceil(rate * (r.long + near)), ir = ctx.createBuffer(1, n, rate), d = ir.getChannelData(0);
  // How dark it is and how loud fall evenly all the way: both are reckoned anew every 32 samples, and between them the loudness falls by the same part each time.
  const falls = 10 ** (-3 / (rate * r.long));
  let low = 0, last = 0;
  for (let i = Math.round(near * rate); i < n; ) {
    const t = i / rate - near, cut = Math.max(350, r.bright * 10 ** (-1.1 * (t / r.long))), a = 1 - Math.exp((-2 * Math.PI * cut) / rate);
    let loud = 10 ** (-3 * (t / r.long));
    for (const end = Math.min(n, i + 32); i < end; i++, loud *= falls) {
      low += a * (s.rng() * 2 - 1 - low);
      last += a * (low - last);
      // It gathers for a moment before it falls: no wall answers with all of it at once.
      d[i] = last * loud * Math.min(1, 0.25 + (i / rate - near) / 0.03);
    }
  }
  for (let i = 0; i < 6; i++) d[Math.min(n - 1, Math.round((near + 0.052 * s.rng() ** 1.3) * rate))]! += (s.rng() < 0.5 ? -1 : 1) * 0.5 * 0.75 ** i;
  let sum = 0;
  for (let i = 0; i < n; i++) sum += d[i]! * d[i]!;
  const k = r.wet / Math.sqrt(sum || 1);
  for (let i = 0; i < n; i++) d[i]! *= k;
  const c = ctx.createConvolver(), g = ctx.createGain(), f = s.filter("highpass", r.thin ?? 190, 0.6);
  c.normalize = false;
  c.buffer = ir;
  g.connect(s.out);
  g.connect(f).connect(c);
  c.connect(s.out);
  return into(s, g);
}

export type Points = readonly (readonly [t: number, v: number])[];

/** How many straight pieces an easing that lasts `long` seconds is drawn in: thirty to a second, and never more than sixteen, which leave it three thousandths of the way off the round line. */
const pieces = (long: number): number => Math.min(16, Math.max(3, Math.ceil(long * 30)));

/**
 * A value over time, from its first point on, eased from each to the next. One short curve for each bend, however long it
 * lasts: a browser takes a curve one number at a time. Regression (2026-12-24, on a graphics card of its own): a curve
 * with a number every 3 ms gave a place's air ninety thousand of them, and the first card lifted stood still for five frames.
 */
export function along(p: AudioParam, points: Points): void {
  const [from, first] = points[0]!;
  p.value = first;
  if (from > 0) p.setValueAtTime(first, 0);
  for (let i = 1; i < points.length; i++) {
    const [t0, a] = points[i - 1]!, [t1, b] = points[i]!;
    // Two curves may touch and never lie over each other, by not so much as the last digit of a sum.
    if (t1 <= t0) continue;
    const n = a === b ? 1 : pieces(t1 - t0);
    p.setValueCurveAtTime(Float32Array.from({ length: n + 1 }, (_, k) => a + (b - a) * (k / n) ** 2 * (3 - (2 * k) / n)), t0, (t1 - t0) * (1 - 1e-9));
  }
}

/** A level over time. */
export function level(s: Synth, points: Points): GainNode {
  const g = s.ctx.createGain();
  along(g.gain, points);
  return g;
}

/** A level that is never still: `depth` of it goes up and down at random, about `hz` times a second. */
export function wavering(s: Synth, from: number, dur: number, hz: number, depth: number): GainNode {
  const { ctx } = s, g = ctx.createGain(), n = Math.max(3, Math.ceil(dur * hz)), curve = new Float32Array(n * 8 + 1);
  const points = Array.from({ length: n + 2 }, () => 1 - depth * s.rng());
  for (let k = 0; k < curve.length; k++) {
    const x = k / 8, i = Math.floor(x), u = x - i;
    curve[k] = points[i]! + (points[i + 1]! - points[i]!) * u * u * (3 - 2 * u);
  }
  g.gain.value = curve[0]!;
  g.gain.setValueCurveAtTime(curve, from, dur);
  return g;
}

// ---- things struck -----------------------------------------------------------------------------------------------------

/** The modes of a board, of a casting (a lock, a lid), of a bar or a pipe, of a glass and of a vibraphone's bar, as ratios to the lowest. */
export const BOARD = [1, 2.21, 3.62, 5.3] as const;
export const CASTING = [1, 1.52, 2.17, 2.83, 3.94, 5.3] as const;
export const BAR = [1, 2.756, 5.404] as const;
export const GLASS = [1, 2.32, 4.25, 6.63] as const;

export type Struck = { readonly at: number; readonly f: number; readonly peak: number; /** How long its lowest mode rings, s. */ readonly ring: number; readonly modes?: readonly number[]; /** Near 1 bright, near 2 dull. */ readonly dull?: number };

/** Something struck: its modes, each a little off from one take to the next, the high ones the sooner gone. */
export function struck(s: Synth, o: Struck): void {
  s.modal(o.at, (o.modes ?? CASTING).map((r) => ({ f: s.vary(o.f * r, 0.022), decay: o.ring * r ** -0.6, amp: o.peak * r ** -(o.dull ?? 1.1) })));
}

/** The knock of the contact itself. */
export const knock = (s: Synth, t: number, freq: number, peak: number, dur = 0.012, q = 0.9): void => s.burst({ at: t, dur, type: "bandpass", freq: s.vary(freq, 0.06), q, attack: 0.0005, peak });

/** Weight: a low push that falls. */
export const push = (s: Synth, t: number, from: number, to: number, dur: number, peak: number): void => s.tone({ type: "sine", freq: s.vary(from, 0.04), to, at: t, dur, peak, attack: 0.002 });

/** Flagstone under a weight: the low of it, and the dull of its face. */
export function stone(s: Synth, t: number, weight: number, from = 135, to = 56): void {
  s.burst({ at: t, dur: 0.03 + 0.05 * weight, type: "lowpass", freq: s.vary(820, 0.06), q: 0.7, attack: 0.0008, peak: weight * 1.7 });
  s.burst({ at: t, dur: 0.02, type: "bandpass", freq: s.vary(1500, 0.08), q: 0.7, attack: 0.0005, peak: weight * 0.7 });
  push(s, t, from, to, 0.07 + 0.12 * weight, weight * 0.75);
}

/** Chips and dust of stone, falling where they fall. */
export const chips = (s: Synth, t: number, span: number, count: number, db: readonly [number, number], freq: readonly [number, number] = [900, 3400]): void =>
  s.grains({ at: t, span, count, dur: [0.004, 0.018], freq, q: 2.4, db, accel: 1.35 });

/** High iron that belongs to no chord, ringing on after what struck it. */
export const iron = (s: Synth, t: number, partials: readonly number[], ring: number, peak: number): void =>
  s.modal(t, partials.map((f, i) => ({ f: s.vary(f, 0.02), decay: ring * (1 - 0.11 * i), amp: peak * (1 - 0.13 * i) })));

// ---- things that move --------------------------------------------------------------------------------------------------

/** Air, or whatever rubs, through one band, its pitch and its level each over time. */
export function band(s: Synth, o: { readonly at: number; readonly dur: number; readonly freq: Points; readonly q: number; readonly loud: Points; readonly shake?: { readonly hz: number; readonly depth: number } }): void {
  const f = s.filter("bandpass", o.freq[0]![1], o.q);
  along(f.frequency, o.freq);
  const g = level(s, o.loud), n = s.noise(o.at, o.dur + 0.01);
  if (o.shake === undefined) s.chain(n, f, g);
  else s.chain(n, f, wavering(s, o.at, o.dur + 0.01, o.shake.hz, o.shake.depth), g);
}

/** Cloth: a rustle that is all folds and no pitch. */
export const cloth = (s: Synth, t: number, dur: number, peak: number, freq = 1050): void =>
  band(s, { at: t, dur, freq: [[t, freq * 0.8], [t + dur * 0.4, freq * 1.25], [t + dur, freq * 0.7]], q: 0.6, loud: [[t, 0], [t + dur * 0.25, peak], [t + dur * 0.6, peak * 0.7], [t + dur, 0]], shake: { hz: 38, depth: 0.95 } });

/** A breath through an open mouth: `to` above `from` goes in, below it comes out. */
export function breath(s: Synth, t: number, dur: number, from: number, to: number, peak: number): void {
  for (const [r, q, k] of [[1, 3.2, 1], [2.45, 4, 0.55], [4.1, 4, 0.16]] as const)
    band(s, { at: t, dur, freq: [[t, from * r], [t + dur, to * r]], q, loud: [[t, 0], [t + dur * (to > from ? 0.7 : 0.18), peak * k], [t + dur, 0]] });
}

/** A shoe on stone, `weight` of him: the heel, its nails, and the sole coming down after it. */
export function boot(s: Synth, t: number, weight: number): void {
  s.burst({ at: t, dur: 0.05, type: "bandpass", freq: s.vary(470, 0.1), q: 0.7, attack: 0.001, peak: weight * 2.2 });
  push(s, t, 112, 58, 0.09 + 0.05 * weight, weight * 0.62);
  knock(s, t + 0.001, 2300, weight * 0.9, 0.008, 1.3);
  const sole = t + s.between(0.055, 0.075);
  s.burst({ at: sole, dur: 0.06, type: "bandpass", freq: s.vary(480, 0.1), q: 0.8, attack: 0.004, peak: weight * 0.9 });
  chips(s, sole, 0.05, 4, [-22, -14]);
}

/** A body struck, `weight` of the blow: the slap of it, the meat, and the weight going in. */
export function flesh(s: Synth, t: number, weight: number): void {
  s.burst({ at: t, dur: 0.035, type: "bandpass", freq: s.vary(1350, 0.1), q: 0.6, attack: 0.0006, peak: 2.4 * weight });
  s.burst({ at: t, dur: 0.08 + 0.1 * weight, type: "bandpass", freq: s.vary(410, 0.08), q: 0.7, attack: 0.001, peak: 3.2 * weight });
  s.burst({ at: t + 0.012, dur: 0.1 + 0.12 * weight, type: "bandpass", freq: s.vary(230, 0.08), q: 0.8, attack: 0.006, peak: 1.6 * weight });
  push(s, t, 128 - 22 * weight, 46, 0.1 + 0.12 * weight, 0.6 * weight);
}

// ---- the desk ----------------------------------------------------------------------------------------------------------

/** Paper moving over paper: a band that goes from `from` to `to`, with the fibre of the sheet in it. */
export const paper = (s: Synth, t: number, dur: number, from: number, to: number, peak: number, q = 0.9): void =>
  band(s, { at: t, dur, freq: [[t, s.vary(from, 0.06)], [t + dur, s.vary(to, 0.06)]], q, loud: [[t, 0], [t + dur * 0.3, peak], [t + dur * 0.65, peak * 0.6], [t + dur, 0]], shake: { hz: 95, depth: 0.7 } });

/** The edge of a stiff card let go, or struck by a finger: a tick with a little of the card's own note. */
export function edge(s: Synth, t: number, freq: number, peak: number): void {
  s.burst({ at: t, dur: 0.007, type: "bandpass", freq: s.vary(freq, 0.08), q: 1, attack: 0.0004, peak });
  s.burst({ at: t, dur: 0.02, type: "bandpass", freq: s.vary(freq * 0.36, 0.08), q: 1.8, attack: 0.0008, peak: peak * 0.55 });
}

/** A card or a sheet laid flat on a desk, `weight` of the hand behind it: the air going out from under it, and the wood. */
export function laid(s: Synth, t: number, weight: number, bright = 2300): void {
  s.burst({ at: t, dur: 0.02 + 0.018 * weight, type: "bandpass", freq: s.vary(bright, 0.08), to: bright * 0.5, q: 0.6, attack: 0.0008, peak: 1.5 });
  s.burst({ at: t, dur: 0.05, type: "bandpass", freq: s.vary(520, 0.08), q: 0.6, attack: 0.001, peak: 1.5 * weight });
  push(s, t, 175, 110, 0.05 + 0.035 * weight, 0.34 * weight);
}

/** Wood struck: a desk, a door, a floor board; `f` its own low note. */
export function wood(s: Synth, t: number, f: number, peak: number, ring = 0.09): void {
  s.burst({ at: t, dur: 0.016, type: "bandpass", freq: s.vary(Math.max(900, f * 7), 0.08), q: 0.7, attack: 0.0005, peak: peak * 1.7 });
  s.burst({ at: t, dur: 0.05, type: "bandpass", freq: s.vary(Math.max(330, f * 2.4), 0.06), q: 1, attack: 0.0008, peak: peak * 2 });
  struck(s, { at: t, f, peak: peak * 0.5, ring, modes: BOARD, dull: 0.8 });
}

/** A small thing of metal set down or sprung: a paper clip, a key, a drawer's catch. */
export function metal(s: Synth, t: number, f: number, ring: number, peak: number): void {
  struck(s, { at: t, f, peak: peak * 0.5, ring, dull: 0.7 });
  s.burst({ at: t, dur: 0.004, type: "highpass", freq: Math.min(7000, f * 1.6), attack: 0.0003, peak: peak * 0.55 });
}

/** A typewriter's key: the bar, the type on the platen, and the frame under both. */
export function key(s: Synth, t: number, peak: number): void {
  s.burst({ at: t, dur: 0.005, type: "bandpass", freq: s.vary(3600, 0.08), q: 0.9, attack: 0.0003, peak: peak * 0.6 });
  s.burst({ at: t + 0.003, dur: 0.018, type: "bandpass", freq: s.vary(1550, 0.12), q: 2.4, attack: 0.0005, peak });
  struck(s, { at: t + 0.002, f: s.vary(820, 0.05), peak: peak * 0.2, ring: 0.035 });
  push(s, t + 0.002, 235, 150, 0.022, peak * 0.24);
}

/** A match: the head dragged, the flare, and the small flame it settles to. */
export function match(s: Synth, t: number, peak: number, flame = 0.2): void {
  s.grains({ at: t, span: 0.05, count: 11, dur: [0.003, 0.009], freq: [2600, 5200], q: 1.4, db: [-9, 0], accel: 0.8 });
  s.burst({ at: t + 0.045, dur: 0.1, type: "bandpass", freq: s.vary(3100, 0.08), to: 1300, q: 0.7, attack: 0.012, peak: peak * 1.1 });
  if (flame > 0) band(s, { at: t + 0.06, dur: flame, freq: [[t, 900], [t + 0.06 + flame, 520]], q: 0.7, loud: [[t + 0.06, 0], [t + 0.1, peak * 0.6], [t + 0.06 + flame, 0]], shake: { hz: 32, depth: 0.7 } });
}

/** A coin among coins, or on a counter. */
export const coin = (s: Synth, t: number, f: number, peak: number, ring = 0.16): void => {
  s.modal(t, [{ f: s.vary(f, 0.015), decay: ring, amp: peak * 0.5 }, { f: s.vary(f * 1.91, 0.015), decay: ring * 0.8, amp: peak * 0.42 }, { f: s.vary(f * 3.17, 0.015), decay: ring * 0.55, amp: peak * 0.3 }]);
  s.burst({ at: t, dur: 0.004, type: "highpass", freq: 4200, attack: 0.0003, peak: peak * 0.35 });
};

// ---- the band ----------------------------------------------------------------------------------------------------------

/** A bar of a vibraphone, struck with a soft mallet and left to ring. */
export function vibe(s: Synth, t: number, f: number, ring: number, peak: number): void {
  s.modal(t, [{ f, decay: ring, amp: peak }, { f: f * 1.003, decay: ring * 0.9, amp: peak * 0.35 }, { f: f * 4, decay: ring * 0.22, amp: peak * 0.16 }, { f: f * 9.9, decay: ring * 0.05, amp: peak * 0.05 }]);
  s.burst({ at: t, dur: 0.012, type: "bandpass", freq: Math.min(5000, f * 3), q: 0.9, attack: 0.001, peak: peak * 0.12 });
}

/** A string of the double bass, plucked: the finger leaving it, the note, and the body behind it. */
export function bass(s: Synth, t: number, f: number, ring: number, peak: number): void {
  const o = s.osc("sawtooth", f * 1.006, t, ring, f), lp = s.filter("lowpass", f * 9, 0.8, { to: f * 2, at: t, until: t + ring * 0.6 });
  s.chain(o, lp, s.env(t, 0.004, ring, peak * 0.5));
  s.tone({ type: "sine", freq: f * 1.006, to: f, at: t, dur: ring, attack: 0.004, peak: peak * 0.7 });
  s.burst({ at: t, dur: 0.02, type: "bandpass", freq: 900, q: 0.8, attack: 0.001, peak: peak * 0.22 });
}

/** A bell: a typewriter's, a shop door's, a telephone's gong. */
export const ding = (s: Synth, t: number, f: number, ring: number, peak: number): void => {
  s.modal(t, [{ f, decay: ring, amp: peak }, { f: f * 1.0045, decay: ring * 0.9, amp: peak * 0.4 }, { f: f * 2.41, decay: ring * 0.5, amp: peak * 0.4 }, { f: f * 3.9, decay: ring * 0.24, amp: peak * 0.24 }]);
  s.burst({ at: t, dur: 0.003, type: "highpass", freq: 4500, attack: 0.0003, peak: peak * 0.25 });
};
