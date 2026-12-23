// The sea, one night for each act, and the fire in a cove. Each is a loop of about a minute drawn in the page. What is
// near is rare: a loop's few events are set far enough apart, and dark enough, to be lived with for an hour.

import type { AudioBed } from "../../../../packages/shell/src/game.ts";
import { Desk, bellParts, bubble, db, glassParts, hz } from "./kit.ts";
import type { Rng, Round } from "./kit.ts";
import { creak } from "./things.ts";

/** What a dark sound needs of a sample rate, and no more: a third less to keep on a phone. */
export const RATE = 22_050;

export const bed = (round: Round, draw: (ctx: BaseAudioContext) => Promise<void>, layerOf?: string): Extract<AudioBed, { readonly seconds: number }> => ({ ...round, rate: RATE, draw, ...(layerOf === undefined ? {} : { layerOf }) });

/** Water that never stops: noise under a filter, its level and its colour each wandering, one side apart from the other. */
function wash(d: Desk, o: { readonly gain: number; readonly low: number; readonly high: number; readonly swells: number; readonly depth: number; readonly pan: number; readonly brown?: boolean }): void {
  for (const side of [-1, 1]) {
    const f = d.filter("lowpass", o.low, 0.5);
    const g = d.ctx.createGain();
    const swell = d.wander(o.swells + (side > 0 ? 1 : 0));
    d.curve(g.gain, (r) => 1 - o.depth + o.depth * swell(r) ** 1.6);
    d.curve(f.frequency, (r) => o.low + (o.high - o.low) * swell(r) ** 2);
    d.hiss(9 + side, o.brown).connect(f).connect(g).connect(d.hold(d.place({ gain: o.gain, pan: side * o.pan })));
  }
}

/** Notes that never stop, each meeting itself at the join, a little apart in the two ears. */
function drone(d: Desk, notes: readonly (readonly [f: number, gain: number])[], o: { readonly low: number; readonly swells: number; readonly gain: number }): void {
  for (const side of [-1, 1]) {
    const lp = d.filter("lowpass", o.low, 0.5);
    const g = d.ctx.createGain();
    const w = d.wander(o.swells + (side > 0 ? 1 : 0));
    d.curve(g.gain, (r) => 0.45 + 0.55 * w(r));
    for (const [f, gain] of notes) {
      const osc = d.ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.value = d.whole(f) + side / d.seconds;
      const a = d.ctx.createGain();
      a.gain.value = db(gain);
      osc.connect(a).connect(lp);
      osc.start(0);
      osc.stop(d.end);
    }
    lp.connect(g).connect(d.hold(d.place({ gain: o.gain, pan: side * 0.6 }), true));
  }
}

/** Moments spread over a round, `gap` apart and never quite: none falls in the first or last second. */
function spread(rng: Rng, seconds: number, gap: readonly [number, number], from = 1): number[] {
  const out: number[] = [];
  for (let t = from + rng() * gap[0]; t < seconds - 1; t += gap[0] + rng() * (gap[1] - gap[0])) out.push(t);
  return out;
}

/** The sea against a quay: a slap that comes in and draws back, and the bubbles it leaves. */
function lap(d: Desk, at: number, gain: number, pan: number, from: number, to: number): void {
  const s = d.synth(d.place({ gain, pan, wet: -16 }));
  const dur = d.between(0.9, 1.7);
  s.burst({ at, dur, type: "bandpass", freq: from, to, q: 0.8, attack: dur * 0.28, peak: 1 });
  s.burst({ at: at + dur * 0.45, dur: dur * 0.9, type: "bandpass", freq: to * 1.6, to: from * 1.5, q: 0.9, attack: dur * 0.35, peak: 0.35 });
  const n = Math.floor(d.between(1, 5));
  for (let i = 0; i < n; i++) bubble(s, at + dur * d.between(0.3, 1.1), d.between(300, 820), d.between(0.05, 0.16));
}

// ---- Glass Harbour: water at a quay, halyards on masts, a bell on a buoy past the wall.

export const HARBOUR: Round = { seconds: 64, tail: 6 };

export async function harbour(ctx: BaseAudioContext): Promise<void> {
  const d = new Desk(ctx, 11, HARBOUR, { gain: 7.5, room: 3.2, dark: 2200, top: 5200 });
  await d.rest();
  wash(d, { gain: -15, low: 260, high: 700, swells: 8, depth: 0.6, pan: 0.7 });
  await d.rest();
  // The air: hardly there, and it moves.
  {
    const f = d.filter("bandpass", 620, 0.8);
    const g = d.ctx.createGain();
    const gust = d.wander(5);
    d.curve(f.frequency, (r) => 430 + 420 * gust(r));
    d.curve(g.gain, (r) => 0.25 + 0.75 * gust(r) ** 2);
    d.hiss(7).connect(f).connect(g).connect(d.hold(d.place({ gain: -25, pan: 0.2 })));
  }
  drone(d, [[hz("D2"), 0], [hz("A2"), -3], [hz("D3"), -9]], { low: 300, swells: 3, gain: -36 });
  for (const t of spread(d.rng, d.seconds, [2.2, 4.6])) lap(d, t, d.between(-20, -14), d.between(-0.8, 0.8), d.between(620, 900), d.between(260, 380));
  await d.rest();
  // Halyards: a gust sets one line tapping its mast, slower as it lets go.
  const taps = [2050, 2310, 2620].map((f) => d.struck([{ f, decay: 0.2, amp: 0.4 }, { f: f * 1.47, decay: 0.12, amp: 0.2 }, { f: f * 0.51, decay: 0.09, amp: 0.25 }], 0.4, 0.05));
  for (const t of spread(d.rng, d.seconds, [6, 11], 3)) {
    const mast = d.pick(taps);
    const to = d.place({ pan: d.between(-0.75, 0.75), wet: -9 });
    let at = t;
    const n = Math.floor(d.between(2, 7));
    for (let i = 0; i < n; i++) {
      d.play(mast, at, to, d.between(-33, -28) - i * 0.8);
      at += d.between(0.26, 0.4) * (1 + i * 0.12);
    }
  }
  // Ropes taking the strain.
  for (const t of [9.5, 27.2, 48.6]) creak(d.synth(d.place({ gain: -25, pan: d.between(-0.6, 0.6), wet: -14 })), t, d.between(0.5, 0.8), d.between(74, 96), 1);
  // The bell buoy, rolled by the swell: two clappers, one a fourth under the other.
  const high = d.struck(bellParts(hz("D5"), 3.4, 3), 3.6);
  const low = d.struck(bellParts(hz("A4"), 3.8, 3), 4);
  const buoy = d.place({ pan: 0.55, wet: -3 });
  for (const t of spread(d.rng, d.seconds, [10, 17], 4)) {
    d.play(high, t, buoy, -21);
    if (d.rng() < 0.75) d.play(low, t + d.between(0.7, 1.1), buoy, -23);
    if (d.rng() < 0.35) d.play(high, t + d.between(1.7, 2.3), buoy, -28);
  }
  // Once a round, a ship a long way out.
  const horn = d.synth(d.place({ gain: -39, pan: -0.5, wet: 0 }));
  const lp = horn.filter("lowpass", 330, 0.7);
  for (const cents of [-6, 5]) horn.osc("sawtooth", hz("D2") * 2 ** (cents / 1200), 40, 3.4).connect(lp);
  horn.chain(lp, horn.swell(40, 0.5, 1.6, 1.3, 1));
}

// ---- The Drowned Choir: under the surface. The people singing further down are a loop of their own (`hymn`), so that
// they can fall silent when the Mother of Bells begins.

export const UNDER: Round = { seconds: 48, tail: 6 };
export const HYMN: Round = { seconds: 72, tail: 8 };

/** Two vowels as their first three resonances (Hz, and dB): "oo" and "ah". */
const OO = [[330, 0], [760, -9], [2350, -30]] as const;
const AH = [[640, 0], [1080, -5], [2550, -20]] as const;

/**
 * Voices on one note, from `at` for `dur`: three to a part, none quite in tune nor in time with the next, their mouths
 * opening from "oo" as they swell.
 */
export function voices(d: Desk, to: AudioNode, f: number, at: number, dur: number, gain: number, open: number, attack = 0.38): void {
  const mix = d.ctx.createGain();
  for (let i = 0; i < 3; i++) {
    const o = d.ctx.createOscillator();
    o.type = "sawtooth";
    o.frequency.value = f * 2 ** (d.between(-9, 9) / 1200);
    const vib = d.ctx.createOscillator();
    vib.frequency.value = d.between(4.4, 5.6);
    const depth = d.ctx.createGain();
    depth.gain.setValueAtTime(0, 0);
    depth.gain.setValueAtTime(0, at);
    depth.gain.linearRampToValueAtTime(f * 0.0045, at + dur * 0.5);
    vib.connect(depth).connect(o.frequency);
    const g = d.ctx.createGain();
    g.gain.value = 0.33;
    o.connect(g).connect(mix);
    const start = Math.max(0, at + d.between(0, 0.12));
    for (const x of [o, vib]) {
      x.start(start);
      x.stop(at + dur + 0.1);
    }
  }
  const env = d.ctx.createGain();
  env.gain.setValueAtTime(0, 0);
  env.gain.setValueAtTime(0, at);
  env.gain.linearRampToValueAtTime(db(gain), at + dur * attack);
  env.gain.setValueAtTime(db(gain), at + dur * 0.62);
  env.gain.linearRampToValueAtTime(0, at + dur);
  env.connect(to);
  for (const [[f0, a0], [f1, a1]] of OO.map((o, i) => [o, AH[i]!] as const)) {
    const mouth = d.filter("bandpass", f0 + (f1 - f0) * open, 4.5);
    const a = d.ctx.createGain();
    a.gain.value = db(a0 + (a1 - a0) * open) * 2;
    mix.connect(mouth).connect(a).connect(env);
  }
}

/**
 * What each part of the hymn holds, twelve seconds a chord, the parts moving by step where they can. It has no F, sharp
 * or natural, so neither a lantern won under it nor a card's note rubs against it.
 */
const PARTS = [
  ["D3", "A3", "D4", "E4"],
  ["C3", "G3", "C4", "E4"],
  ["G2", "G3", "B3", "D4"],
  ["A2", "E3", "A3", "E4"],
  ["E3", "G3", "B3", "E4"],
  ["A2", "E3", "A3", "C4"],
] as const;

export async function under(ctx: BaseAudioContext): Promise<void> {
  const d = new Desk(ctx, 23, UNDER, { gain: 7, room: 3, dark: 1100, top: 2600 });
  await d.rest();
  wash(d, { gain: -13, low: 150, high: 420, swells: 5, depth: 0.55, pan: 0.8 });
  await d.rest();
  // The water's own hum, bending as it moves by.
  for (const side of [-1, 1]) {
    const f = d.filter("bandpass", 300, 3);
    const w = d.wander(4 + (side > 0 ? 1 : 0));
    d.curve(f.frequency, (r) => 240 + 330 * w(r));
    d.hiss(8 + side).connect(f).connect(d.hold(d.place({ gain: -19, pan: side * 0.6 })));
  }
  // Air going up.
  for (const t of spread(d.rng, d.seconds, [5, 10], 2)) {
    const s = d.synth(d.place({ gain: -31, pan: d.between(-0.8, 0.8), wet: -8 }));
    const n = Math.floor(d.between(4, 12));
    let at = t;
    for (let i = 0; i < n; i++) {
      bubble(s, at, d.between(230, 520) * (1 + i * 0.05), d.between(0.4, 1));
      at += d.between(0.05, 0.19);
    }
  }
}

export async function hymn(ctx: BaseAudioContext): Promise<void> {
  const d = new Desk(ctx, 29, HYMN, { gain: -1.3, room: 5, dark: 1100, top: 2600 });
  await d.rest();
  // The surface is between them and us: it lets the low through, and moves.
  const water = d.filter("lowpass", 700, 0.6);
  const surface = d.wander(9);
  d.curve(water.frequency, (r) => 520 + 420 * surface(r));
  water.connect(d.place({ gain: -21, wet: -1 }));
  const bar = d.seconds / PARTS.length;
  for (const [i, chord] of PARTS.entries()) {
    await d.rest();
    chord.forEach((n, part) => {
      // Every other chord the top voice opens its mouth; the third is half as loud, so the hymn has a breath in it.
      const soft = i === 2 || i === 5 ? -5 : 0;
      voices(d, water, hz(n), i * bar + part * 0.35 + 0.4, bar * 1.12, [0, -2, -4, -5][part]! + soft, part === 3 ? 0.75 : i % 2 === 0 ? 0.15 : 0.4);
    });
  }
  // A bell in a drowned tower, moved by the current.
  const great = d.struck(bellParts(hz("D3"), 7, 3.5), 7.5);
  const less = d.struck(bellParts(hz("A3"), 5, 4), 5.5);
  const tower = d.place({ pan: -0.35, wet: 0 });
  for (const [t, b, g] of [[6.2, great, -30], [29.8, less, -34], [31.4, great, -33], [55.5, great, -31], [58.1, less, -36]] as const) d.play(b, t, tower, g);
}

// ---- Midnight Sound: open water, wide and low, with almost nothing in it.

export const MIDNIGHT: Round = { seconds: 80, tail: 10 };

export async function midnight(ctx: BaseAudioContext): Promise<void> {
  const d = new Desk(ctx, 37, MIDNIGHT, { gain: 5, room: 6, dark: 1500, top: 4200 });
  await d.rest();
  wash(d, { gain: -34, low: 90, high: 210, swells: 4, depth: 0.65, pan: 0.9, brown: true });
  await d.rest();
  // The breath of it, high enough for a small speaker: one long swell, then the other side's.
  for (const side of [-1, 1]) {
    const f = d.filter("bandpass", 420, 0.6);
    const g = d.ctx.createGain();
    const w = d.wander(4 + (side > 0 ? 1 : 0));
    d.curve(f.frequency, (r) => 300 + 420 * w(r));
    d.curve(g.gain, (r) => 0.12 + 0.88 * w(r) ** 2.4);
    d.hiss(9 + side).connect(f).connect(g).connect(d.hold(d.place({ gain: -11, pan: side * 0.85 })));
  }
  drone(d, [[hz("D2"), 0], [hz("A1"), -6], [hz("A2"), -4], [hz("D3"), -9]], { low: 240, swells: 2, gain: -30 });
  // Stars: a note far up, come and gone before you are sure of it.
  for (const [t, n, pan] of [[11, "A5", -0.6], [38, "E5", 0.7], [64, "D5", 0.1]] as const) {
    const s = d.synth(d.place({ gain: -37, pan, wet: 2 }));
    s.chain(s.osc("sine", hz(n), t, 9), s.swell(t, 4, 0.5, 4.4, 1));
    s.chain(s.osc("sine", hz(n) * 2.003, t, 9), s.swell(t + 1, 3.5, 0.2, 3.6, 0.25));
  }
  // The lost ferry, once a round, asking.
  const horn = d.synth(d.place({ gain: -36, pan: 0.35, wet: 4 }));
  for (const [n, at, dur] of [["A2", 50, 2.2], ["D3", 52.6, 3.2]] as const) {
    const lp = horn.filter("lowpass", 420, 0.7);
    for (const cents of [-5, 6]) horn.osc("sawtooth", hz(n) * 2 ** (cents / 1200), at, dur).connect(lp);
    horn.chain(lp, horn.swell(at, 0.5, dur * 0.4, dur * 0.42, 1));
  }
}

// ---- A cove: a small fire, over whatever sea is outside it.

export const COVE: Round = { seconds: 24, tail: 2 };

export async function cove(ctx: BaseAudioContext): Promise<void> {
  const d = new Desk(ctx, 51, COVE, { gain: 14, room: 0.7, dark: 1600, top: 5000 });
  await d.rest();
  const g = d.ctx.createGain();
  const w = d.wander(11);
  d.curve(g.gain, (r) => 0.5 + 0.5 * w(r));
  d.hiss(7).connect(d.filter("bandpass", 260, 0.5)).connect(g).connect(d.hold(d.place({ gain: -21 })));
  // Dry wood: single cracks, and now and then a run of them.
  const s = d.synth(d.place({ gain: -26, pan: -0.15, wet: -12 }));
  for (let t = 0.3; t < d.seconds; t += d.between(0.12, 0.75)) {
    s.burst({ at: t, dur: d.between(0.004, 0.016), type: "bandpass", freq: d.between(900, 2900), q: 1.1, attack: 0.0008, peak: d.between(0.15, 0.8) });
    if (d.rng() < 0.1) s.grains({ at: t, span: 0.25, count: 9, dur: [0.003, 0.01], freq: [1100, 3000], q: 1.3, db: [-16, -3], accel: 1.4 });
  }
  for (const t of [4.4, 13.1, 19.7]) s.tone({ type: "sine", freq: 120, to: 70, at: t, dur: 0.18, attack: 0.005, peak: 0.8 });
}

// ---- Where the boat lies still, over the act's sea: what is near enough to touch. A drop off a rope or an oar, the rope
// itself, a plank against the quay, one of them every 8 to 15 seconds and nothing between: a place, and not a tune.

export const NEAR: Round = { seconds: 58, tail: 4 };

export async function near(ctx: BaseAudioContext): Promise<void> {
  const d = new Desk(ctx, 67, NEAR, { gain: 6, room: 1.9, dark: 3200, top: 6500 });
  await d.rest();
  const drop = (at: number, gain: number, pan: number): void => {
    const s = d.synth(d.place({ gain, pan, wet: -5 })), f = d.between(620, 980);
    s.burst({ at, dur: 0.006, type: "bandpass", freq: 3400, q: 0.9, attack: 0.0006, peak: 0.4 });
    s.tone({ type: "sine", freq: f, to: f * 1.9, at: at + 0.012, dur: 0.075, attack: 0.004, peak: 1 });
    s.tone({ type: "sine", freq: f * 0.52, to: f * 0.8, at: at + 0.02, dur: 0.05, attack: 0.004, peak: 0.35 });
  };
  const rope = (at: number, pan: number): void => {
    const s = d.synth(d.place({ gain: -19, pan, wet: -11 }));
    creak(s, at, d.between(0.55, 0.85), d.between(78, 100), 1);
    if (d.rng() < 0.6) creak(s, at + d.between(1, 1.3), 0.4, d.between(66, 80), 0.6);
  };
  const plank = (at: number, pan: number): void => {
    const s = d.synth(d.place({ gain: -20, pan, wet: -9 }));
    for (const [t, peak] of [[0, 1], [d.between(0.42, 0.6), 0.55]] as const) {
      s.modal(at + t, [{ f: d.between(176, 204), decay: 0.09, amp: 0.8 * peak }, { f: 430, decay: 0.05, amp: 0.35 * peak }, { f: 910, decay: 0.02, amp: 0.14 * peak }]);
      s.burst({ at: at + t, dur: 0.02, type: "lowpass", freq: 700, q: 0.7, attack: 0.001, peak: 0.4 * peak });
    }
    bubble(s, at + 0.9, 420, 0.2);
  };
  spread(d.rng, d.seconds, [8.5, 14.5], 2).forEach((t, i) => {
    const pan = d.between(-0.7, 0.7);
    if (i % 4 === 1) rope(t, pan);
    else if (i % 4 === 3) plank(t, pan);
    else {
      drop(t, -21, pan);
      if (d.rng() < 0.5) drop(t + d.between(0.35, 0.7), -27, pan);
    }
  });
}

/** Sounds that play glass over a bed (music.ts). */
export const glassNote = (d: Desk, name: string, seconds: number): AudioBuffer => d.struck(glassParts(hz(name), seconds), seconds + 0.1, 0.04);

export const SEA = {
  "sea.1": bed(HARBOUR, harbour),
  "sea.2": bed(UNDER, under),
  hymn: bed(HYMN, hymn),
  "sea.3": bed(MIDNIGHT, midnight),
  cove: bed(COVE, cove),
  near: bed(NEAR, near),
};
