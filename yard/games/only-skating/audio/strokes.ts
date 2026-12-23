// What Only Skating's sounds are made of: seven plies of maple, a truck's iron, flagstone, cloth, breath, a boot, and the
// room they are struck in. Each stroke is drawn with the shell's seeded synth (packages/shell/src/audio/synth.ts);
// patches.ts puts them together.
//
// owner 2026-12-02, BRIEF §5: sound effects are synthesized; no samples are downloaded.

import type { Synth } from "../../../packages/shell/src/audio/synth.ts";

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
};

/** The strokes in a room of stone: a few walls answer, and then all of them at once, darker the longer it goes on. */
export function room(s: Synth, r: Room): Synth {
  const { ctx } = s, rate = ctx.sampleRate, near = r.near ?? 0.011;
  const n = Math.ceil(rate * (r.long + near)), ir = ctx.createBuffer(1, n, rate), d = ir.getChannelData(0);
  let low = 0, last = 0;
  for (let i = Math.round(near * rate); i < n; i++) {
    const t = i / rate - near, cut = Math.max(350, r.bright * 10 ** (-1.1 * (t / r.long)));
    const a = 1 - Math.exp((-2 * Math.PI * cut) / rate);
    low += a * (s.rng() * 2 - 1 - low);
    last += a * (low - last);
    // It gathers for a moment before it falls: no wall answers with all of it at once.
    d[i] = last * 10 ** (-3 * (t / r.long)) * Math.min(1, 0.25 + t / 0.03);
  }
  for (let i = 0; i < 6; i++) d[Math.min(n - 1, Math.round((near + 0.052 * s.rng() ** 1.3) * rate))]! += (s.rng() < 0.5 ? -1 : 1) * 0.5 * 0.75 ** i;
  let sum = 0;
  for (let i = 0; i < n; i++) sum += d[i]! * d[i]!;
  const k = r.wet / Math.sqrt(sum || 1);
  for (let i = 0; i < n; i++) d[i]! *= k;
  const c = ctx.createConvolver(), g = ctx.createGain();
  c.normalize = false;
  c.buffer = ir;
  g.connect(s.out);
  g.connect(c);
  c.connect(s.out);
  return into(s, g);
}

export type Points = readonly (readonly [t: number, v: number])[];

/** A value over time, from its first point on, eased from each to the next. */
export function along(p: AudioParam, points: Points): void {
  const from = points[0]![0], long = points.at(-1)![0] - from, n = Math.max(2, Math.ceil(long / 0.003)), curve = new Float32Array(n);
  let i = 1;
  for (let k = 0; k < n; k++) {
    const t = from + (long * k) / (n - 1);
    while (i < points.length - 1 && t > points[i]![0]) i++;
    const [t0, a] = points[i - 1]!, [t1, b] = points[i]!, u = Math.min(1, Math.max(0, (t - t0) / (t1 - t0)));
    curve[k] = a + (b - a) * u * u * (3 - 2 * u);
  }
  p.value = curve[0]!;
  if (from > 0) p.setValueAtTime(curve[0]!, 0);
  p.setValueCurveAtTime(curve, from, long);
}

/** A level over time. */
export function level(s: Synth, points: Points): GainNode {
  const g = s.ctx.createGain();
  along(g.gain, points[0]![0] > 0 ? [[0, points[0]![1]], ...points] : points);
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

/** The modes of a deck, of a casting (a truck, a plate) and of a bar or a pipe (a rail), as ratios to the lowest. */
export const DECK = [1, 2.21, 3.62, 5.3] as const;
export const CASTING = [1, 1.52, 2.17, 2.83, 3.94, 5.3] as const;
export const BAR = [1, 2.756, 5.404] as const;

export type Struck = { readonly at: number; readonly f: number; readonly peak: number; /** How long its lowest mode rings, s. */ readonly ring: number; readonly modes?: readonly number[]; /** Near 1 bright, near 2 dull. */ readonly dull?: number };

/** Something struck: its modes, each a little off from one take to the next, the high ones the sooner gone. */
export function struck(s: Synth, o: Struck): void {
  s.modal(o.at, (o.modes ?? CASTING).map((r) => ({ f: s.vary(o.f * r, 0.022), decay: o.ring * r ** -0.6, amp: o.peak * r ** -(o.dull ?? 1.1) })));
}

/** The knock of the contact itself. */
export const knock = (s: Synth, t: number, freq: number, peak: number, dur = 0.012, q = 0.9): void => s.burst({ at: t, dur, type: "bandpass", freq: s.vary(freq, 0.06), q, attack: 0.0005, peak });

/** Weight: a low push that falls. */
export const push = (s: Synth, t: number, from: number, to: number, dur: number, peak: number): void => s.tone({ type: "sine", freq: s.vary(from, 0.04), to, at: t, dur, peak, attack: 0.002 });

/** Seven plies of maple on something hard, `f` the deck's own note: a crack, a tock, and nothing after it. */
export function ply(s: Synth, t: number, f: number, peak: number): void {
  s.burst({ at: t, dur: 0.02, type: "bandpass", freq: s.vary(f * 3.4, 0.07), q: 0.8, attack: 0.0005, peak: peak * 1.5 });
  s.burst({ at: t, dur: 0.045, type: "bandpass", freq: s.vary(f * 1.3, 0.06), q: 1.6, attack: 0.0008, peak: peak * 1.3 });
  struck(s, { at: t, f, peak: peak * 0.75, ring: 0.06, modes: DECK, dull: 1 });
}

/** A truck: a casting on an axle, its nuts a little loose. */
export function truck(s: Synth, t: number, f: number, ring: number, peak: number): void {
  struck(s, { at: t, f, peak, ring, dull: 0.85 });
  knock(s, t + s.between(0.007, 0.012), 2700, peak * 0.5, 0.006, 1.6);
}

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

/** Hard wheels on flagstone, as loud as `loud` has it: a rumble with the grain of the stone in it, and two ticks at every joint, the front wheels and then the back. */
export function wheels(s: Synth, loud: Points, joints: readonly number[] = []): void {
  const from = loud[0]![0], dur = loud.at(-1)![0] - from, g = level(s, loud);
  g.connect(s.out);
  const on = into(s, g);
  for (const [hz, q, peak, shake] of [[118, 0.9, 1.5, 14], [320, 1.1, 1, 31], [1150, 1.3, 0.3, 47]] as const) band(on, { at: from, dur, freq: [[from, s.vary(hz, 0.05)], [from + dur, hz * 0.86]], q, loud: [[from, peak], [from + dur, peak]], shake: { hz: shake, depth: 0.75 } });
  for (const t of joints) for (const [late, k] of [[0, 1], [s.between(0.036, 0.044), 0.8]] as const) {
    knock(on, t + late, 1500, 2.2 * k, 0.012, 1.2);
    push(on, t + late, 190, 120, 0.03, 1.1 * k);
  }
}

/** Cloth: a rustle that is all folds and no pitch. */
export const cloth = (s: Synth, t: number, dur: number, peak: number, freq = 1050): void =>
  band(s, { at: t, dur, freq: [[t, freq * 0.8], [t + dur * 0.4, freq * 1.25], [t + dur, freq * 0.7]], q: 0.6, loud: [[t, 0], [t + dur * 0.25, peak], [t + dur * 0.6, peak * 0.7], [t + dur, 0]], shake: { hz: 38, depth: 0.95 } });

/** A breath through an open mouth: `to` above `from` goes in, below it comes out. */
export function breath(s: Synth, t: number, dur: number, from: number, to: number, peak: number): void {
  for (const [r, q, k] of [[1, 3.2, 1], [2.45, 4, 0.55], [4.1, 4, 0.16]] as const)
    band(s, { at: t, dur, freq: [[t, from * r], [t + dur, to * r]], q, loud: [[t, 0], [t + dur * (to > from ? 0.7 : 0.18), peak * k], [t + dur, 0]] });
}

/** Something swung through the air, at its nearest `near` of the way through. */
export const swung = (s: Synth, t: number, dur: number, low: number, high: number, peak: number, near = 0.68, q = 1.5): void =>
  band(s, { at: t, dur, freq: [[t, low], [t + dur * near, high], [t + dur, low * 1.3]], q, loud: [[t, 0], [t + dur * near, peak], [t + dur, 0]] });

/** A soldier's boot on flagstone, `weight` of him: the heel, its nails, and the sole coming down after it. */
export function boot(s: Synth, t: number, weight: number): void {
  s.burst({ at: t, dur: 0.05, type: "bandpass", freq: s.vary(470, 0.1), q: 0.7, attack: 0.001, peak: weight * 2.2 });
  push(s, t, 112, 58, 0.09 + 0.05 * weight, weight * 0.62);
  knock(s, t + 0.001, 2300, weight * 0.9, 0.008, 1.3);
  const sole = t + s.between(0.055, 0.075);
  s.burst({ at: sole, dur: 0.06, type: "bandpass", freq: s.vary(480, 0.1), q: 0.8, attack: 0.004, peak: weight * 0.9 });
  chips(s, sole, 0.05, 4, [-22, -14]);
}

/** A body struck, `weight` of the blow: the meat of it, and the coat over it. */
export function flesh(s: Synth, t: number, weight: number): void {
  s.burst({ at: t, dur: 0.05 + 0.05 * weight, type: "bandpass", freq: s.vary(430, 0.08), q: 0.8, attack: 0.001, peak: 2.6 * weight });
  s.burst({ at: t, dur: 0.028, type: "bandpass", freq: s.vary(1250, 0.1), q: 0.7, attack: 0.0006, peak: 1.7 * weight });
  push(s, t, 118 - 22 * weight, 44, 0.09 + 0.09 * weight, 0.75 * weight);
}
