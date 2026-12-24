// Pelagic's sounds, each a seeded patch drawn with the shared synth (packages/client/tools/audio/synth.ts) and levelled as
// the shared renderer levels them. No recording and no borrowed sound.
//
// Everything is water. Its smallest part is the drop: a bubble leaving a surface rings at one pitch, which bends up as it
// closes and dies away at once. A small body joining is one drop, a big one the water it pushes aside; food falls as a
// patter of them; a chain is a scale of them. What is hard is shell and bone, what is alive with light is glass, and
// weight is a low sine with its body above it, so that a phone plays it too. Every sound goes through the same short room
// (`Sea`), which is what puts them in one place.
//
// The pitches are those of the beds: D minor's five notes, D F G A C. A ladder's ten rungs are two octaves of them.
//
// `level` is dB over the bus's peak: a tick of a chain far under it, and a blow above it, so that it drives the limiter
// and presses the bed down (play.ts `MIX`). A ladder has one take a rung, for the rung is its change; what repeats without
// one has three.

import type { Patch } from "../../../packages/client/tools/audio/patches.ts";
import { Synth } from "../../../packages/client/tools/audio/synth.ts";
import type { EndSound, Gather, Hand, Ladder, LoomSound, Murmur, One, PelagicSound } from "./cues.ts";
import { LADDERS, RUNGS, rungOf } from "./cues.ts";

// ---- pitch -----------------------------------------------------------------------------------------------------------------

const D2 = 73.42;
const D3 = 146.83;
const D4 = 293.66;
const D5 = 587.33;
/** The scale in semitones over D. */
const FIVE = [0, 3, 5, 7, 10] as const;
/** The `i`-th note of the scale from `base`, on up through the octaves. */
const note = (base: number, i: number): number => base * 2 ** (Math.floor(i / 5) + FIVE[((i % 5) + 5) % 5]! / 12);
const up = (f: number, semitones: number): number => f * 2 ** (semitones / 12);
/** The ear is sharpest from 2 to 5 kHz, and what rings there cuts: a partial lies the lower the further it is over 1500 Hz. */
const ease = (f: number): number => Math.min(1, (1500 / f) ** 1.5);

// ---- the water every sound is in ---------------------------------------------------------------------------------------------

/** The synth in a short, dark room: what is drawn goes out as it is, and again as the water around it gives it back. */
class Sea extends Synth {
  override readonly out: AudioNode;

  constructor(s: Synth, wet: number, tail: number) {
    super(s.ctx, Math.floor(s.rng() * 2 ** 32));
    const ctx = s.ctx;
    const dry = ctx.createGain();
    dry.connect(ctx.destination);
    this.out = dry;
    if (wet <= 0) return;
    // The room's answer: noise that dies away, its highs first, as they do in water.
    const n = Math.floor(ctx.sampleRate * tail);
    const ir = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = ir.getChannelData(0);
    let low = 0;
    for (let i = 0; i < n; i++) {
      const t = i / n;
      low += (0.5 * (1 - t) ** 2 + 0.03) * (this.rng() * 2 - 1 - low);
      d[i] = low * Math.exp(-5.5 * t) * Math.min(1, i / (0.006 * ctx.sampleRate));
    }
    const room = ctx.createConvolver();
    room.buffer = ir;
    const back = ctx.createGain();
    back.gain.value = wet;
    dry.connect(room).connect(back).connect(ctx.destination);
  }

  /**
   * Noise as heavy as a tone of the same `peak`: a narrow or low band holds little of the noise's power, so it is raised by
   * what the band leaves out.
   */
  private lift(type: BiquadFilterType, freq: number, q: number): number {
    return type === "bandpass" ? Math.min(9, Math.sqrt((9000 * q) / freq)) : type === "lowpass" ? Math.min(6, Math.sqrt(9000 / freq)) : 1;
  }

  override burst(o: Parameters<Synth["burst"]>[0]): void {
    super.burst({ ...o, peak: (o.peak ?? 1) * this.lift(o.type, Math.sqrt(o.freq * (o.to ?? o.freq)), o.q ?? 0.707) });
  }

  /** One drop: a bubble's ring, bending up from `f` by `bend` as it closes. */
  drop(at: number, f: number, dur: number, peak = 1, bend = 1.28): void {
    this.tone({ type: "sine", freq: this.vary(f, 0.004), to: f * bend, at, dur, peak: peak * ease(f), attack: 0.002 });
    this.tone({ type: "sine", freq: f * 2.02, to: f * 2 * bend, at, dur: dur * 0.45, peak: peak * 0.22 * ease(f * 2.02), attack: 0.001 });
  }

  /** Water moving: noise in a band that slides, swelling for `lead` of its length and dying for the rest. */
  rush(at: number, dur: number, from: number, to: number, peak = 1, lead = 0.35, q = 0.9): void {
    const n = this.noise(at, dur);
    this.chain(n, this.filter("bandpass", this.vary(from, 0.05), q, { to: this.vary(to, 0.05), at, until: at + dur }), this.swell(at, dur * lead, 0, dur * (1 - lead) - 0.002, peak * this.lift("bandpass", Math.sqrt(from * to), q)));
  }

  /** Weight: a low sine that falls, its body above it and a knock, so a small speaker still sounds the blow. */
  boom(at: number, f: number, dur: number, peak = 1, knock = 0.6): void {
    const body = Math.max(210, f * 2.6);
    this.tone({ type: "sine", freq: this.vary(f, 0.04), to: f * 0.55, at, dur, peak: peak * 0.5, attack: 0.003 });
    this.tone({ type: "triangle", freq: this.vary(body, 0.03), to: body * 0.5, at, dur: dur * 0.55, peak: peak * 0.6, attack: 0.002 });
    this.burst({ at, dur: Math.min(0.09, dur * 0.35), type: "bandpass", freq: Math.max(480, f * 7), to: 300, q: 0.9, attack: 0.001, peak: peak * knock });
  }

  /**
   * The press of deep water after a blow, for `dur`: so low that it is felt more than heard. It also holds the limiter
   * down (play.ts `MIX`), so the bed gives way for as long as this lasts, on a speaker too small to sound it as well.
   */
  press(at: number, dur: number, peak = 1): void {
    this.chain(this.osc("sine", 40, at, dur, 33), this.swell(at, 0.03, dur * 0.45, dur * 0.55 - 0.03, peak));
  }

  /** A swallow: the note goes down the throat and comes up closed, and the mouth shapes it, from open to shut to open. */
  glup(at: number, f: number, dur: number, peak = 1): void {
    const env = this.swell(at, dur * 0.1, dur * 0.4, dur * 0.48, peak);
    const o = this.ctx.createOscillator();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(f * 1.25, at);
    o.frequency.exponentialRampToValueAtTime(f * 0.66, at + dur * 0.45);
    o.frequency.exponentialRampToValueAtTime(f * 1.5, at + dur * 0.95);
    o.start(at);
    o.stop(at + dur + 0.02);
    const mouth = this.filter("bandpass", 820, 3.2);
    mouth.frequency.setValueAtTime(this.vary(820, 0.08), at);
    mouth.frequency.exponentialRampToValueAtTime(300, at + dur * 0.42);
    mouth.frequency.exponentialRampToValueAtTime(this.vary(1150, 0.08), at + dur * 0.95);
    o.connect(mouth);
    this.chain(o, this.filter("lowpass", f * 2, 0.7), env);
    const lips = this.ctx.createGain();
    lips.gain.value = 1.7;
    mouth.connect(lips).connect(env);
    this.burst({ at: at + dur * 0.4, dur: dur * 0.3, type: "bandpass", freq: 620, to: 1500, q: 4, attack: 0.006, peak: peak * 0.5 });
  }

  /** Teeth through something soft: a tear of wet grains and the lips after it. */
  bite(at: number, dur: number, peak = 1): void {
    this.grains({ at, span: dur, count: Math.max(5, Math.round(dur * 150)), dur: [0.006, 0.018], freq: [650, 2300], q: 4, db: [-9, 0], accel: 0.8 });
    this.burst({ at, dur: dur * 0.9, type: "bandpass", freq: this.vary(1300, 0.1), to: 520, q: 1.6, attack: 0.002, peak: peak * 0.8 });
  }

  /** Shell and bone: a short hollow knock with a ring that is no chord. */
  shell(at: number, f: number, dur: number, peak = 1): void {
    const g = this.vary(f, 0.02);
    this.modal(at, [
      { f: g, decay: dur, amp: peak * 0.7 },
      { f: g * 2.32, decay: dur * 0.6, amp: peak * 0.42 * ease(g * 2.32) },
      { f: g * 4.25, decay: dur * 0.32, amp: peak * 0.26 * ease(g * 4.25) },
      { f: g * 6.6, decay: dur * 0.18, amp: peak * 0.14 * ease(g * 6.6) },
    ]);
    this.burst({ at, dur: 0.012, type: "bandpass", freq: Math.min(5200, g * 9), q: 0.8, attack: 0.0006, peak: peak * 0.4 });
  }

  /** A living light: glass, touched. */
  glass(at: number, f: number, dur: number, peak = 1): void {
    const p = peak * ease(f);
    this.tone({ type: "sine", freq: f, at, dur, peak: p, attack: 0.004 });
    this.tone({ type: "sine", freq: f * 1.004, at, dur: dur * 0.9, peak: p * 0.5, attack: 0.012 });
    this.tone({ type: "sine", freq: f * 2.76, at, dur: dur * 0.35, peak: peak * 0.22 * ease(f * 2.76), attack: 0.002 });
  }

  /** A held low voice: two saws a hair apart behind a filter that opens to `open` times the note and closes. */
  voice(at: number, dur: number, f: number, to: number, peak = 1, open = 5, lead = 0.4): void {
    const lp = this.filter("lowpass", f * 1.6, 1.1);
    lp.frequency.setValueAtTime(f * 1.6, at);
    lp.frequency.exponentialRampToValueAtTime(f * open, at + dur * lead);
    lp.frequency.exponentialRampToValueAtTime(f * 1.4, at + dur);
    for (const m of [0.996, 1.005]) this.osc("sawtooth", f * m, at, dur, to * m).connect(lp);
    this.chain(lp, this.swell(at, dur * lead, 0, dur * (1 - lead), peak * 0.5));
  }

  /** A great animal far off: one breath, its pitch going where `path` says, [part of the length, Hz]. */
  call(at: number, dur: number, path: readonly (readonly [number, number])[], peak = 1): void {
    const lp = this.filter("lowpass", Math.max(...path.map(([, f]) => f)) * 4, 0.7);
    for (const [m, a] of [[1, 1], [2, 0.45], [3, 0.2]] as const) {
      const o = this.ctx.createOscillator();
      o.type = "sine";
      o.frequency.setValueAtTime(path[0]![1] * m, at);
      for (const [t, f] of path.slice(1)) o.frequency.exponentialRampToValueAtTime(f * m, at + dur * t);
      const depth = this.ctx.createGain();
      depth.gain.value = path[0]![1] * m * 0.008;
      this.osc("sine", 5.1, at, dur).connect(depth).connect(o.frequency);
      const g = this.ctx.createGain();
      g.gain.value = a;
      o.start(at);
      o.stop(at + dur + 0.02);
      o.connect(g).connect(lp);
    }
    this.chain(lp, this.swell(at, dur * 0.22, dur * 0.3, dur * 0.46, peak * 0.6));
  }

  /** Bubbles going up: `n` drops over `span`, higher and thinner as they go. */
  bubbles(at: number, span: number, n: number, from: number, to: number, peak = 1): void {
    for (let i = 0; i < n; i++) {
      const u = (i + this.rng() * 0.7) / n;
      this.drop(at + span * u, from * (to / from) ** u * this.between(0.86, 1.16), this.between(0.03, 0.075), peak * (1 - 0.6 * u) * this.between(0.5, 1), 1.4);
    }
  }

  /** A drop with no octave: the note `i` of the scale in every octave at once, loudest in the middle, so the next one is always higher. */
  endless(at: number, i: number, dur: number, peak = 1): void {
    for (let k = -1; k < 5; k++) {
      const f = note(D3, i % 5) * 2 ** k;
      const w = Math.exp(-0.5 * (Math.log2(f / 720) / 0.95) ** 2);
      if (w > 0.04) this.drop(at, f, dur * (1.25 - k * 0.12), peak * w * 0.7, 1.16);
    }
  }

  /** Water rising and falling away with a chord in it: the crest of a long chain, `size` 1 to 5. */
  wave(dur: number, size: number): void {
    const crest = dur * 0.46;
    const n = this.noise(0, dur);
    const lp = this.filter("lowpass", 260, 0.6);
    lp.frequency.setValueAtTime(260, 0);
    lp.frequency.exponentialRampToValueAtTime(1300 + size * 750, crest);
    lp.frequency.exponentialRampToValueAtTime(220, dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.1, 0);
    g.gain.linearRampToValueAtTime(1.9, crest);
    g.gain.setTargetAtTime(0, crest, (dur - crest) / 4);
    this.chain(n, this.filter("highpass", 130, 0.6), lp, g);
    for (const [k, s] of [0, 7, 12, 15, 19, 24, 31].slice(0, size + 2).entries()) {
      const f = up(D3, s);
      const lead = crest * (0.55 + 0.06 * k);
      this.chain(this.osc("triangle", f, 0, dur), this.swell(0, lead, crest - lead + 0.04, dur - crest - 0.06, 0.13));
      this.chain(this.osc("sine", f * 2.003, 0, dur), this.swell(0, lead, crest - lead + 0.04, (dur - crest) * 0.7, 0.05));
    }
    const drops = 6 + size * 7;
    for (let i = 0; i < drops; i++) {
      const u = i / drops;
      this.endless(crest * 1.25 * u ** 0.8, i, 0.11, 0.12 + 0.2 * u);
    }
    if (size >= 4) this.boom(crest, 58, 0.9, 0.5);
  }
}

// ---- the table ---------------------------------------------------------------------------------------------------------------

type Draw = (s: Sea) => void;
/** A patch `ms` long in the sea's room: `wet` how much of the room, `tail` how long it answers, in seconds. */
const fx = (ms: number, level: number, draw: Draw, variants: 1 | 2 | 3 = 3, wet = 0.5, tail = 0.45): Patch => ({ ms, variants, level, draw: (s) => draw(new Sea(s, wet, tail)) });

/** A ladder: `draw` at each rung's pitch, from `base` up. */
const RUNG: Readonly<Record<Ladder, { readonly ms: number; readonly level: number; readonly base: number; readonly draw: (s: Sea, f: number) => void }>> = {
  // A card comes to hand: a flick of a fin and a drop.
  // A card swishes in and goes into the sand, as long as client/dealt.tsx `DRAWN.flies` carries it.
  draw: { ms: 520, level: -13, base: D5, draw: (s, f) => { s.rush(0, 0.27, 1100, 3200, 0.55, 0.8, 1.2); s.rush(0.28, 0.1, 1900, 520, 1, 0.08, 1); s.drop(0.285, f, 0.09, 0.5, 1.2); } },
  // A little one slips in: two quick drops, a fifth apart.
  "join.small": { ms: 320, level: -8.5, base: D5, draw: (s, f) => { s.drop(0, f, 0.11); s.drop(0.052, f * 1.5, 0.07, 0.5); s.rush(0, 0.08, 1800, 3000, 0.25); } },
  // A grown fish: a rounder drop with a body, and the water closing after it.
  "join.mid": { ms: 460, level: -8.5, base: D4, draw: (s, f) => { s.drop(0, f, 0.22, 1, 1.18); s.tone({ type: "triangle", freq: f / 2, to: f * 0.56, at: 0, dur: 0.16, peak: 0.6, attack: 0.004 }); s.rush(0.01, 0.2, 500, 1300, 0.26, 0.3); s.drop(0.09, f * 2, 0.08, 0.3); } },
  // One of the great ones: the water it pushes aside, its own low note, and what it leaves bubbling.
  "join.big": { ms: 900, level: -10, base: D3, draw: (s, f) => { s.boom(0, 62, 0.42, 0.9, 0.4); s.rush(0, 0.5, 220, 900, 0.4, 0.3, 0.7); s.drop(0.02, f, 0.44, 0.9, 1.1); s.tone({ type: "triangle", freq: f * 1.5, at: 0.05, dur: 0.4, peak: 0.35, attack: 0.03 }); s.bubbles(0.24, 0.42, 7, 380, 1100, 0.4); } },
  // A line of a card happens: the smallest thing there is.
  sounds: { ms: 260, level: -8.5, base: D5, draw: (s, f) => { s.drop(0, f, 0.05, 1, 1.12); } },
  eat: { ms: 430, level: -12, base: D4, draw: (s, f) => { s.bite(0, 0.07, 0.9); s.glup(0.07, f * 0.8, 0.15, 1); s.drop(0.2, f * 2, 0.05, 0.35, 1.5); } },
  // Whole, not chewed: a deeper throat and nothing before it but the water going in.
  gulp: { ms: 540, level: -13, base: D3, draw: (s, f) => { s.rush(0, 0.12, 1500, 380, 0.7, 0.6, 1.4); s.glup(0.075, f * 1.15, 0.23, 1.2); s.drop(0.29, f * 3, 0.05, 0.3, 1.5); } },
  grow: { ms: 560, level: -15.5, base: D4, draw: (s, f) => {
    // Something stretching: the note swells a fifth with a wobble in it.
    for (const [m, a, t] of [[1, 0.8, "triangle"], [2, 0.25, "sine"]] as const) {
      const o = s.osc(t, f * m, 0, 0.3, f * m * 1.5);
      const depth = s.ctx.createGain();
      depth.gain.value = f * m * 0.03;
      s.osc("sine", 17, 0, 0.3).connect(depth).connect(o.frequency);
      s.chain(o, s.swell(0, 0.16, 0.03, 0.11, a));
    }
    s.drop(0.27, f * 3, 0.06, 0.3);
  } },
  // Food falls: three crumbs, each lower.
  drop: { ms: 340, level: -10.5, base: D5, draw: (s, f) => { for (const [i, m] of [1, 0.749, 0.5].entries()) s.drop(i * s.vary(0.042, 0.2), f * m, 0.07, 0.9 - i * 0.15, 0.93); s.burst({ at: 0.09, dur: 0.09, type: "lowpass", freq: 420, attack: 0.02, peak: 0.35 }); } },
  // Something dies and goes down: the note sinks an octave as its last air goes up.
  sink: { ms: 640, level: -10, base: D4, draw: (s, f) => { s.tone({ type: "triangle", freq: f * 1.3, to: f * 0.5, at: 0, dur: 0.42, peak: 0.8, attack: 0.008 }); s.rush(0, 0.36, 900, 240, 0.2, 0.2); s.bubbles(0.12, 0.3, 5, 700, 1900, 0.3); } },
  hit: { ms: 260, level: -0.5, base: D4, draw: (s, f) => { s.burst({ at: 0, dur: 0.03, type: "bandpass", freq: 1700, q: 0.8, attack: 0.0006, peak: 0.9 }); s.tone({ type: "triangle", freq: f * 1.5, to: f * 0.75, at: 0, dur: 0.13, peak: 1, attack: 0.001 }); s.boom(0, 130, 0.1, 0.5); } },
  // Muscle drawn tight.
  pump: { ms: 470, level: -11, base: D3, draw: (s, f) => {
    const trem = s.ctx.createGain();
    trem.gain.value = 0.6;
    const depth = s.ctx.createGain();
    depth.gain.value = 0.4;
    s.osc("sine", 31, 0, 0.26).connect(depth).connect(trem.gain);
    const o = s.osc("sawtooth", f, 0, 0.26, f * 1.335);
    s.chain(o, s.filter("lowpass", f * 3, 2, { to: f * 7, at: 0, until: 0.24 }), trem, s.swell(0, 0.17, 0.02, 0.06, 0.9));
  } },
  mana: { ms: 460, level: -13, base: D5, draw: (s, f) => { s.glass(0, f, 0.34, 0.9); s.tone({ type: "sine", freq: f / 2, at: 0, dur: 0.24, peak: 0.5, attack: 0.02 }); } },
  // A nettle: a prick and the fizz under it.
  sting: { ms: 240, level: -3.5, base: D5, draw: (s, f) => {
    s.burst({ at: 0, dur: 0.006, type: "highpass", freq: 3200, attack: 0.0004, peak: 0.8 });
    const am = s.ctx.createGain();
    am.gain.value = 0.5;
    const depth = s.ctx.createGain();
    depth.gain.value = 0.5;
    s.osc("square", 67, 0, 0.14).connect(depth).connect(am.gain);
    s.chain(s.osc("sawtooth", f * 1.5, 0, 0.14, f * 1.42), s.filter("bandpass", f * 3, 1.6), am, s.env(0, 0.002, 0.14, 0.9));
  } },
  hurt: { ms: 300, level: -1, base: D3, draw: (s, f) => { s.burst({ at: 0, dur: 0.07, type: "lowpass", freq: 900, attack: 0.001, peak: 0.9 }); for (const m of [1.5, 1.59]) s.tone({ type: "triangle", freq: f * m, to: f * m * 0.86, at: 0, dur: 0.17, peak: 0.6, attack: 0.003 }); } },
};

const GATHER: { readonly [K in Gather]: Patch } = {
  ...(Object.fromEntries([0, 1, 2, 3, 4].map((i) => [`spray.${i}`, fx(320, -10.5, (s) => s.endless(0, i, 0.13), 2)])) as Record<`spray.${0 | 1 | 2 | 3 | 4}`, Patch>),
  // A scale in one breath, each run taking up where the last leaves off: [starts, lasts, notes, the first note].
  ...(Object.fromEntries(
    ([[0.05, 0.26, 4, 3], [0.3, 0.42, 8, 7], [0.7, 0.62, 14, 15], [1.3, 0.95, 26, 29]] as const).map(([from, lasts, n, first], k) => [
      `run.${k + 1}`,
      fx((from + lasts) * 1000 + 420, [-9.5, -9, -7, -7.5][k]!, (s) => {
        s.rush(0, from + lasts * 1.1, 260, 900 + k * 500, 0.22, 0.8);
        for (let i = 0; i < n; i++) s.endless(from + lasts * (i / n) ** 0.92, first + i, 0.1, 0.5 + (0.5 * i) / n);
      }, 1),
    ]),
  ) as Record<`run.${1 | 2 | 3 | 4}`, Patch>),
  "wash.1": fx(1500, -12.5, (s) => s.wave(1.4, 1), 1, 0.4, 0.6),
  "wash.2": fx(1900, -11.5, (s) => s.wave(1.8, 2), 1, 0.4, 0.6),
  "wash.3": fx(2500, -10, (s) => s.wave(2.4, 3), 1, 0.4, 0.7),
  "wash.4": fx(3200, -9, (s) => s.wave(3.1, 4), 1, 0.4, 0.8),
  "wash.5": fx(4200, -7.5, (s) => s.wave(4, 5), 2, 0.4, 0.9),
};

/** A run of small shells, one catch counted: `n` of them, each higher or lower than the last. */
const clinks = (s: Sea, n: number, first: number, step: number): void => {
  for (let i = 0; i < n; i++) s.shell(i * s.vary(0.052, 0.12), note(D5, first + i * step), 0.08, 0.9 - i * 0.06);
};
/** A jet of ink: the burst out of her, its weight, and the cloud opening. */
const jet = (s: Sea, dur: number, deep: number): void => {
  s.burst({ at: 0, dur: dur * 0.5, type: "bandpass", freq: 1100, to: 240, q: 0.8, attack: 0.004 });
  s.boom(0, deep, dur * 0.6, 0.8);
  s.rush(dur * 0.12, dur * 0.85, 420, 130, 0.9, 0.3, 0.7);
  s.bubbles(dur * 0.2, dur * 0.6, Math.round(6 * dur + 4), 260, 700, 0.35);
};
/** Something heavy meets something: the blow at once, since what brings it is a sound of its own that ends there (client/blow.ts), then what flies off and the water it drove. */
const blow = (s: Sea, f: number, dur: number): void => {
  s.boom(0, f, dur, 1);
  s.burst({ at: 0, dur: 0.05 + dur * 0.15, type: "bandpass", freq: 1500, to: 500, q: 0.7, attack: 0.001, peak: 0.5 });
  s.rush(0.005, 0.1 + dur * 0.6, 1100, 260, 0.4, 0.1);
};
/** Her hunter's heart, or the hunt's: two low knocks. */
const heart = (s: Sea, at: number, peak: number): void => {
  s.boom(at, 58, 0.15, peak, 0.05);
  s.boom(at + 0.17, 50, 0.17, peak * 0.7, 0.05);
};

/** A boss comes in (client/looms.ts). Each ends on the D its own music stands on, so that the music comes out of it. */
const LOOM: { readonly [K in LoomSound]: Patch } = {
  // Next to nothing: what is asked for with it is that all else goes quiet.
  "boss.hush": fx(120, -48, (s) => s.press(0, 0.1, 1), 1, 0),
  // Something as long as the page goes by over her: the water it pushes, there at once, highest as it is over her, and closing behind it.
  "boss.nears": fx(1900, -6.5, (s) => { s.rush(0, 0.7, 120, 420, 0.7, 0.2, 0.7); s.rush(0, 1.5, 90, 330, 1, 0.34, 0.7); s.rush(0.36, 1.25, 480, 110, 0.8, 0.2, 0.7); s.voice(0, 1.5, 52, 42, 0.9, 5, 0.4); s.bubbles(0.7, 0.8, 12, 210, 640, 0.3); }, 1, 0.6, 0.8),
  // One stroke, and the sword rings as he stops on it.
  "boss.darts": fx(2200, -2, (s) => {
    s.rush(0, 0.3, 260, 3900, 1, 0.93, 1.1);
    s.boom(0.27, 60, 0.5, 1.2, 0.8);
    s.press(0.28, 0.6, 0.6);
    s.rush(0.28, 0.7, 2600, 190, 0.8, 0.06, 0.7);
    for (const [f, a] of [[up(D5, 7), 0.6], [up(D5, 12), 0.4], [up(D5, 19), 0.22]] as const) s.glass(0.27, f, 1.3, a);
    s.shell(0.27, 311, 0.3, 0.5);
    s.bubbles(0.32, 0.7, 24, 320, 1700, 0.5);
    s.voice(0.3, 1.4, D2, D2, 0.8, 5, 0.3);
  }, 1, 0.55, 1),
  // Two slow beats of a great tail, and the small quick ones that go where he goes.
  "boss.cruises": fx(2600, -2, (s) => {
    for (const [at, k] of [[0, 1], [0.78, 0.8]] as const) { s.rush(at, 0.7, 110, 460, k, 0.5, 0.7); s.boom(at + 0.32, 48, 0.5, 0.9 * k, 0.2); }
    s.voice(0.1, 2, D2 * 1.06, D2, 1, 6, 0.4);
    s.voice(0.4, 1.8, up(D2, 7) * 1.03, up(D2, 7), 0.6, 8, 0.5);
    for (let i = 0; i < 9; i++) s.rush(0.7 + 0.11 * i, 0.1, 700 + 60 * i, 1500 + 90 * i, 0.14 + 0.02 * i, 0.4, 1.6);
  }, 1, 0.6, 1.1),
  // A filament comes up to its note; and behind it, one after another, there are the teeth.
  "boss.lamp": fx(2400, -3, (s) => {
    for (const [f, a] of [[up(D5, 12), 0.45], [up(D5, 12) * 1.006, 0.35], [up(D5, 19), 0.2]] as const) s.chain(s.osc("sine", f * 0.97, 0, 1.6, f), s.swell(0, 0.35, 0.4, 0.8, a));
    for (let i = 0; i < 9; i++) s.shell(0.22 + 0.042 * i, 540 + 70 * ((i * 4) % 9), 0.1, 0.42 + 0.03 * i);
    s.boom(0.56, 50, 0.8, 1.1, 0.4);
    s.press(0.56, 0.8, 0.6);
    s.voice(0.4, 1.7, D2 * 0.944, D2, 1, 9, 0.35);
    s.bubbles(0.6, 0.8, 16, 200, 900, 0.45);
  }, 1, 0.6, 1.2),
  // An arm's haul, and another, sucker after sucker, and all of her opens.
  "boss.unfolds": fx(2640, -4, (s) => {
    for (const [at, k] of [[0, 0.8], [0.46, 1]] as const) {
      s.rush(at, 0.44, 150, 900, k, 0.6, 0.8);
      for (let i = 0; i < 9; i++) s.drop(at + 0.06 + 0.3 * (i / 9) ** 0.8, s.vary(900 * 0.88 ** i, 0.05), 0.05, 0.5 * k, 0.7);
      s.boom(at + 0.36, 52, 0.5, 1.05 * k, 0.3);
    }
    s.rush(0.86, 1, 1300, 150, 0.8, 0.14, 0.6);
    for (const [f, a] of [[D2, 1], [up(D2, 7), 0.6], [up(D2, 13), 0.35]] as const) s.voice(0.7, 1.5, f * 0.94, f, a, 11, 0.35);
  }, 1, 0.55, 1.1),
  // Wind, and cloth that fills with it; and as she comes to rest a string of glass under her, each lower than the last.
  "boss.sails": fx(2600, -3, (s) => {
    s.rush(0, 0.85, 500, 2100, 1, 0.55, 0.6);
    s.rush(0.1, 1.3, 180, 420, 0.8, 0.4, 0.7);
    for (let i = 0; i < 7; i++) s.burst({ at: 0.2 + i * 0.075, dur: 0.06, type: "lowpass", freq: 900 - 70 * i, to: 240, q: 0.6, attack: 0.002, peak: 0.6 - 0.05 * i });
    s.boom(0.62, 58, 0.6, 1, 0.4);
    for (const [i, st] of [19, 15, 12, 7, 3, 0].entries()) s.glass(0.8 + i * 0.13, up(D4, st), 0.9, 0.42 - i * 0.03);
    s.bubbles(0.6, 1.1, 18, 230, 1100, 0.45);
    s.voice(0.7, 1.6, D2, D2, 0.8, 6, 0.4);
  }, 1, 0.65, 1.1),
  // Thousands that take the light from one another, ever higher; and it has drawn its breath and lets it go at her.
  "boss.kindles": fx(2500, -3, (s) => {
    s.voice(0, 1.1, D2 * 0.94, D2, 0.9, 7, 0.8);
    for (let i = 0; i < 26; i++) s.shell(0.05 + 0.6 * (i / 26) ** 0.8, up(D4, (i * 24) / 26), 0.08, 0.25 + 0.014 * i);
    s.grains({ at: 0.05, span: 0.65, count: 70, dur: [0.003, 0.01], freq: [1200, 4600], q: 3, db: [-24, -10] });
    s.rush(0.36, 0.34, 700, 180, 0.7, 0.8, 0.8);
    s.boom(0.7, 50, 0.8, 1.2, 0.5);
    s.press(0.7, 0.8, 0.6);
    s.rush(0.7, 1, 260, 1500, 1, 0.16, 0.7);
    for (const [st, a] of [[0, 1], [7, 0.6], [14, 0.4], [21, 0.2]] as const) s.voice(0.72, 1.5, up(D2, st) * 0.97, up(D2, st), a, 9, 0.2);
    s.bubbles(0.75, 0.9, 20, 200, 1000, 0.5);
  }, 1, 0.55, 1.2),
  // Two lids snap, twice, and at each a light so bright that it rings; the second one stays.
  "boss.flashes": fx(2300, -3, (s) => {
    for (const [at, k] of [[0, 0.6], [0.38, 1]] as const) {
      s.shell(at, 760, 0.05, 0.7 * k);
      s.shell(at + 0.014, 420, 0.07, 0.6 * k);
      s.burst({ at: at + 0.01, dur: 0.16, type: "highpass", freq: 3400, to: 1500, q: 0.7, attack: 0.001, peak: 0.55 * k });
      for (const [f, a] of [[up(D5, 12), 0.5], [up(D5, 13), 0.3], [up(D5, 19), 0.3], [up(D5, 24), 0.16]] as const) s.glass(at + 0.01, f, 0.5 + 1.1 * k, a * k);
      s.boom(at + 0.01, 54, 0.6, 1.1 * k, 0.6);
    }
    s.press(0.4, 0.8, 0.6);
    s.voice(0.42, 1.6, D2 * 1.06, D2, 0.9, 9, 0.2);
    s.voice(0.46, 1.4, up(D2, 13), up(D2, 12), 0.45, 9, 0.3);
    s.bubbles(0.5, 0.8, 16, 260, 1200, 0.45);
  }, 1, 0.6, 1.1),
  // Round once, all in bubbles; and he barks at her, three times, the first the loudest.
  "boss.rolls": fx(2400, -2.5, (s) => {
    s.rush(0, 0.75, 180, 900, 1, 0.5, 0.8);
    s.bubbles(0.05, 0.75, 30, 240, 1500, 0.55);
    s.boom(0.6, 56, 0.5, 1.1, 0.5);
    for (const [at, k] of [[0.78, 1], [1.12, 0.7], [1.42, 0.5]] as const) {
      s.call(at, 0.24, [[0, 128], [0.25, 212], [0.6, 176], [1, 104]], k);
      s.voice(at, 0.3, D2 * 1.5, D2, 0.9 * k, 12, 0.12);
      s.grains({ at, span: 0.2, count: 26, dur: [0.004, 0.012], freq: [500, 1500], q: 2, db: [-18, -8] });
    }
    s.voice(0.7, 1.6, D2, D2, 0.7, 5, 0.3);
  }, 1, 0.6, 1.1),
  // A stroke out of nowhere past her ear, and the colours run over him with a crackle.
  "boss.jets": fx(2200, -4.5, (s) => {
    s.rush(0, 0.1, 420, 3100, 0.8, 0.92, 1.2);
    s.boom(0.07, 72, 0.34, 1.2, 0.7);
    s.rush(0.08, 0.7, 3100, 200, 1, 0.05, 0.8);
    s.bubbles(0.15, 0.8, 26, 220, 1200, 0.55);
    s.grains({ at: 0.5, span: 0.7, count: 60, dur: [0.003, 0.011], freq: [1300, 4200], q: 3, db: [-20, -8] });
    s.voice(0.3, 1.5, up(D2, 7), D2, 0.9, 12, 0.3);
    s.voice(0.34, 1.4, up(D2, 13), up(D2, 12), 0.5, 9, 0.4);
  }, 1, 0.55, 1),
};

/** A hunter's end. */
const END: { readonly [K in EndSound]: Patch } = {
  // The loudest of a fight: bone and weight at once, then the water that was shoved coming back.
  "end.blow": fx(1500, 6, (s) => { s.press(0.005, 0.9, 1); s.boom(0, 52, 0.9, 1.2, 0.9); s.shell(0, 176, 0.2, 0.9); s.shell(0.012, 118, 0.26, 0.6); s.burst({ at: 0, dur: 0.16, type: "bandpass", freq: 2100, to: 420, q: 0.6, attack: 0.0006, peak: 1 }); s.tone({ type: "triangle", freq: D3, to: D2 * 0.7, at: 0, dur: 0.7, peak: 0.6, attack: 0.002 }); s.rush(0.14, 1.1, 1500, 120, 0.8, 0.16, 0.6); s.grains({ at: 0.02, span: 0.4, count: 36, dur: [0.005, 0.02], freq: [320, 1900], q: 1.4, db: [-14, -5], accel: 1.6 }); }, 3, 0.7, 1),
  // Its breath goes out of it as it turns, and it goes down.
  "end.over": fx(1700, -6, (s) => { s.call(0, 1.35, [[0, 196], [0.2, 185], [1, 58]], 0.9); s.voice(0.05, 1.3, D2 * 1.5, D2 * 0.72, 0.8, 5, 0.25); s.glup(0.1, 96, 0.3, 0.7); s.rush(0.2, 1.2, 760, 120, 0.7, 0.45, 0.7); s.bubbles(0.12, 1, 18, 190, 900, 0.5); }, 2, 0.6, 0.9),
  // The ink lets go; its colours run out over five drops; and it swings down, a little lower each time.
  "end.slack": fx(1800, -4, (s) => { jet(s, 0.46, 88); for (const [i, k] of [9, 7, 8, 5, 3].entries()) s.drop(0.1 + i * 0.075, note(D4, k), 0.09, 0.5 - i * 0.05, 0.86); s.call(0.2, 1.4, [[0, 294], [0.22, 220], [0.42, 247], [0.64, 175], [0.8, 185], [1, 110]], 0.62); s.rush(0.3, 1.2, 520, 140, 0.4, 0.4, 0.8); s.bubbles(0.35, 0.9, 9, 300, 1100, 0.3); }, 2, 0.7, 0.9),
  // One light out after another, each on its own note, and the last alone.
  "end.apart": fx(1900, -7, (s) => { for (let i = 0; i < 9; i++) { const at = 1.45 * (i / 9) ** 0.86; s.shell(at, note(D4, 9 - i), 0.09, 0.55 - i * 0.03); s.glass(at, note(D5, 9 - i), 0.42, 0.5 - i * 0.035); } s.tone({ type: "triangle", freq: D4, to: D2 * 1.5, at: 0.05, dur: 1.3, peak: 0.4, attack: 0.03 }); s.rush(0, 1.4, 640, 150, 0.45, 0.25, 0.8); s.bubbles(0.2, 1.1, 12, 360, 1500, 0.3); }, 2, 0.7, 0.9),
  // Its legs snap in, and then nothing holds it up.
  "end.folds": fx(1700, -6.5, (s) => { for (let i = 0; i < 7; i++) s.shell(0.02 + i * 0.032, 420 - i * 34, 0.06, 0.8 - i * 0.05); s.shell(0.27, 150, 0.16, 0.9); s.tone({ type: "triangle", freq: D4 * 1.1, to: D2 * 0.9, at: 0.34, dur: 0.95, peak: 0.55, attack: 0.05 }); s.rush(0.34, 1, 420, 1300, 0.6, 0.85, 0.8); s.bubbles(0.3, 0.7, 10, 260, 900, 0.4); }, 2, 0.6, 0.8),
  // One long breath let go, and the note under it is a rest and not a fall.
  "end.sleeps": fx(2560, -6.5, (s) => { s.call(0, 1.7, [[0, 147], [0.25, 165], [0.6, 110], [1, 73]], 0.9); s.rush(0.05, 1.3, 420, 1700, 0.8, 0.3, 0.6); s.bubbles(0.05, 1.4, 30, 170, 1300, 0.6); for (const [i, st] of [0, 7, 12].entries()) s.chain(s.osc("triangle", up(D3, st), 0.8 + i * 0.08, 1.3), s.swell(0.8 + i * 0.08, 0.45, 0.2, 0.62, 0.26)); }, 1, 0.8, 1.1),
  "end.up": fx(1600, -6.5, (s) => { for (let i = 0; i < 14; i++) s.rush(1 * (i / 14) ** 0.8, 0.1, 900 + 60 * i, 2100 + 90 * i, 0.7 * (1 - i / 16), 0.4, 1.4); s.call(0.05, 0.8, [[0, 587], [0.3, 494], [1, 330]], 0.5); s.bubbles(0.1, 1.2, 26, 300, 2000, 0.6); }, 1, 0.7, 0.8),
  // The hum of a lamp that burned all its life runs down to nothing, and it goes down after it.
  "end.dims": fx(2400, -6.5, (s) => { s.tone({ type: "sawtooth", freq: D3, to: D2 * 0.5, at: 0, dur: 0.9, peak: 0.16, attack: 0.02 }); s.tone({ type: "triangle", freq: D4, to: D2, at: 0, dur: 0.85, peak: 0.5, attack: 0.01 }); s.call(0.5, 1.5, [[0, 147], [0.3, 123], [1, 46]], 0.9); s.voice(0.55, 1.5, D2 * 1.3, D2 * 0.6, 0.8, 5, 0.25); s.rush(0.6, 1.4, 520, 90, 0.6, 0.5, 0.7); s.bubbles(0.5, 1.3, 14, 170, 800, 0.45); }, 1, 0.7, 1.1),
  // It catches once more: one spark on glass.
  "end.catches": fx(420, -10, (s) => { s.shell(0, 1180, 0.03, 0.6); s.glass(0.004, note(D5, 7), 0.22, 0.6); s.tone({ type: "sawtooth", freq: D3 * 1.02, to: D3 * 0.9, at: 0, dur: 0.12, peak: 0.2, attack: 0.002 }); s.grains({ at: 0, span: 0.07, count: 12, dur: [0.002, 0.006], freq: [2600, 6200], q: 3, db: [-16, -6] }); }, 3, 0.4, 0.5),
  // The bed is torn open from here to there: stones and all, and slower and slower.
  "end.ploughs": fx(1700, -2.5, (s) => { s.burst({ at: 0, dur: 1.3, type: "bandpass", freq: 520, to: 130, q: 0.5, attack: 0.02, peak: 0.9 }); s.grains({ at: 0, span: 1.3, count: 110, dur: [0.006, 0.026], freq: [240, 1700], q: 1.3, db: [-17, -5], accel: 1.5 }); s.voice(0.02, 1.2, D2 * 1.1, D2 * 0.55, 0.7, 9, 0.35); for (let i = 0; i < 6; i++) s.shell(0.06 + 1.1 * (i / 6) ** 1.4, s.between(150, 330), 0.09, 0.42 - i * 0.05); }, 2, 0.6, 0.8),
  // Maren's: one long fall, all the way down, and what breath she had goes up from it.
  "end.hers": fx(3600, 0, (s) => { s.call(0, 2.2, [[0, 311], [0.12, 330], [0.45, 196], [0.8, 98], [1, 49]], 1); s.tone({ type: "triangle", freq: D4, to: D2 * 0.5, at: 0.02, dur: 2.3, peak: 0.5, attack: 0.04 }); s.voice(0.1, 2.6, D2 * 1.5, D2 * 0.5, 0.8, 4, 0.3); s.rush(0, 2.2, 900, 90, 0.8, 0.12, 0.6); for (let i = 0; i < 10; i++) s.drop(0.2 + 1.9 * (i / 10) ** 0.7, s.between(380, 820), 0.09, 0.45 * (1 - i / 11), 1.4); s.bubbles(0.05, 1.7, 22, 180, 1100, 0.5); }, 1, 0.8, 1.4),
  // What it weighs, the sand it lands in, and what was lying there coming down again.
  "end.lands": fx(1100, -0.5, (s) => { s.press(0.01, 0.5, 0.7); s.boom(0, 46, 0.6, 1.2, 0.35); s.burst({ at: 0, dur: 0.5, type: "lowpass", freq: 620, to: 160, attack: 0.004, peak: 0.9 }); s.grains({ at: 0.03, span: 0.5, count: 46, dur: [0.006, 0.022], freq: [380, 1500], q: 1.1, db: [-20, -8], accel: 1.7 }); s.boom(0.24, 60, 0.22, 0.4, 0.2); for (let i = 0; i < 5; i++) s.shell(0.2 + i * 0.05, note(D5, i % 3), 0.05, 0.22); }, 2, 0.5, 0.7),
  "end.settles": fx(1000, -7, (s) => { s.burst({ at: 0, dur: 0.6, type: "lowpass", freq: 520, to: 150, attack: 0.05, peak: 0.9 }); s.boom(0.01, 66, 0.3, 0.5, 0.05); s.grains({ at: 0.04, span: 0.6, count: 30, dur: [0.006, 0.02], freq: [420, 1400], q: 1.1, db: [-24, -13], accel: 1.5 }); s.bubbles(0.15, 0.6, 5, 420, 1100, 0.3); }, 2, 0.6, 0.7),
};

const ONE: { readonly [K in One]: Patch } = {
  // ---- her turn
  "turn.start": fx(620, -12, (s) => { s.rush(0, 0.42, 350, 1100, 0.45, 0.5); s.drop(0.05, D4, 0.2, 0.8, 1.1); s.drop(0.17, up(D4, 7), 0.24, 0.8, 1.1); }, 2),
  // The light goes: a fifth falls to its root and the water closes in. It begins a moment in: the press of END TURN lands first.
  "turn.hunt": fx(900, -11.5, (s) => { s.rush(0, 0.7, 620, 150, 0.6, 0.35); s.tone({ type: "triangle", freq: up(D3, 7), to: D3, at: 0.07, dur: 0.42, peak: 0.6, attack: 0.02 }); s.tone({ type: "triangle", freq: D3, to: D2 * 1.01, at: 0.23, dur: 0.55, peak: 0.8, attack: 0.04 }); }, 2),
  "card.play": fx(360, -12, (s) => { s.rush(0, 0.12, 900, 2300, 0.7, 0.4); s.boom(0.015, 150, 0.11, 0.6); s.drop(0.05, 440, 0.07, 0.5); }),
  // A stone set down in silt, and what it gives opening.
  lay: fx(820, -13.5, (s) => { s.shell(0, 196, 0.16, 0.9); s.boom(0, 95, 0.16, 0.5); s.grains({ at: 0.02, span: 0.22, count: 22, dur: [0.006, 0.02], freq: [500, 1800], q: 1.2, db: [-22, -12] }); for (const [f, a] of [[D3, 0.5], [up(D3, 7), 0.42], [D4, 0.3]] as const) s.chain(s.osc("triangle", f, 0.04, 0.62), s.swell(0.04, 0.2, 0.08, 0.34, a)); }),
  unlay: fx(560, -16, (s) => { for (const [f, a] of [[D4, 0.5], [up(D3, 7), 0.4]] as const) s.chain(s.osc("triangle", f, 0, 0.32, f * 0.75), s.swell(0, 0.03, 0.05, 0.24, a)); s.shell(0.24, 160, 0.1, 0.6); }, 2),
  leave: fx(520, -11, (s) => { s.rush(0, 0.26, 500, 2600, 0.9, 0.55); s.drop(0.12, D4, 0.1, 0.5, 1.9); }),
  rise: fx(560, -11, (s) => { for (const [i, k] of [0, 3, 5].entries()) s.drop(i * 0.075, note(D4, k), 0.12, 0.8, 1.35); s.rush(0.05, 0.3, 600, 2200, 0.5, 0.6); }),
  // Too many in one place: bodies squeezed past each other.
  room: fx(540, -11.5, (s) => { s.glup(0, 150, 0.17, 0.9); s.glup(0.11, 205, 0.15, 0.8); s.burst({ at: 0.02, dur: 0.2, type: "bandpass", freq: 420, to: 900, q: 7, attack: 0.05, peak: 0.9 }); }),
  "eat.big": fx(760, -12.5, (s) => { for (const [i, at] of [0, 0.13, 0.25].entries()) s.bite(at, 0.08, 0.9 - i * 0.1); s.glup(0.31, 128, 0.27, 1.5); s.bubbles(0.52, 0.12, 3, 420, 800, 0.35); }),
  "vent.small": fx(620, -10, (s) => { s.rush(0, 0.46, 320, 1900, 1, 0.3, 0.7); s.boom(0, 84, 0.3, 0.6); s.bubbles(0.05, 0.36, 9, 260, 900, 0.4); }),
  // The chimney opens: a roar with a boil in it.
  "vent.big": fx(1300, -5.5, (s) => { s.press(0.04, 0.8, 0.6); s.boom(0, 56, 0.7, 1); s.rush(0, 1.05, 210, 1500, 1.1, 0.22, 0.6); s.burst({ at: 0.03, dur: 0.8, type: "highpass", freq: 2400, attack: 0.12, peak: 0.22 }); s.bubbles(0.06, 0.85, 26, 170, 800, 0.6); }, 2, 0.5, 0.7),
  "hit.heavy": fx(520, 0.5, (s) => { blow(s, 78, 0.34); s.shell(0, 240, 0.12, 0.45); }),
  // The sting does its work: three throbs, each weaker and lower.
  stung: fx(560, -1.5, (s) => { for (let i = 0; i < 3; i++) { const at = i * 0.115; s.chain(s.osc("sawtooth", 330 * 0.9 ** i, at, 0.1), s.filter("bandpass", 950 * 0.85 ** i, 2.2), s.env(at, 0.004, 0.13, 0.9 - i * 0.22)); s.boom(at, 120, 0.09, 0.4 - i * 0.1); } }),
  // Light in the eyes: glass going round.
  dazzle: fx(760, -11.5, (s) => { for (const [i, k] of [10, 12, 9, 13, 11].entries()) s.glass(i * 0.052, note(D4, k), 0.36, 0.7); const o = s.osc("sine", note(D4, 10), 0.05, 0.5); const d = s.ctx.createGain(); d.gain.value = 90; s.osc("sine", 9, 0.05, 0.5).connect(d).connect(o.frequency); s.chain(o, s.swell(0.05, 0.08, 0.1, 0.32, 0.3)); }, 2),
  look: fx(620, -15.5, (s) => { s.tone({ type: "sine", freq: D5 * 2, at: 0, dur: 0.16, peak: 0.8, attack: 0.004 }); s.tone({ type: "sine", freq: up(D5 * 2, 7), at: 0.13, dur: 0.3, peak: 0.7, attack: 0.004 }); }, 2, 0.9, 0.5),
  // It does its own trick: a flick, and its two-note call.
  act: fx(520, -11.5, (s) => { s.rush(0, 0.08, 700, 1700, 0.5); s.glup(0, 240, 0.12, 0.6); s.tone({ type: "triangle", freq: up(D4, 7), at: 0.1, dur: 0.12, peak: 0.8, attack: 0.008 }); s.tone({ type: "triangle", freq: D5, to: D5 * 1.02, at: 0.2, dur: 0.2, peak: 0.9, attack: 0.008 }); }),
  stones: fx(820, -12.5, (s) => { for (const [i, k] of [5, 8, 6, 10].entries()) { s.shell(i * 0.095, note(D3, k), 0.12, 0.6); s.glass(i * 0.095, note(D4, k), 0.42, 0.45); } }, 1),
  // Suckers taking hold, one after another, and the arm closing.
  arm: fx(780, -14.5, (s) => { for (const [i, f] of [920, 720, 580, 460, 380].entries()) s.drop(i * 0.05, f, 0.04, 0.8, 0.72); s.chain(s.osc("triangle", D3, 0.16, 0.36), s.swell(0.16, 0.12, 0.05, 0.18, 0.7)); }, 2),
  aside: fx(460, -15, (s) => { s.rush(0, 0.2, 1500, 800, 0.8, 0.5); s.shell(0.16, 260, 0.06, 0.5); }, 2),
  // The young one is grown: its own scale, up to the light.
  grown: fx(1250, -10.5, (s) => { for (const [i, st] of [0, 5, 12, 17, 24].entries()) s.drop(i * 0.085, up(D4, st), 0.2, 0.8, 1.08); for (const st of [0, 7, 12, 14]) s.chain(s.osc("triangle", up(D4, st), 0.3, 0.75), s.swell(0.3, 0.16, 0.12, 0.46, 0.24)); s.glass(0.43, up(D5, 24), 0.6, 0.35); s.rush(0, 0.5, 400, 1900, 0.35, 0.8); }, 1),
  spend: fx(380, -15, (s) => { s.rush(0, 0.24, 1600, 420, 0.8, 0.25); s.drop(0.12, 260, 0.1, 0.6, 0.75); }),
  // ---- her ink: more of it each time, and three clouds that are light, breath and heat
  "ink.small": fx(620, -8.5, (s) => jet(s, 0.42, 92)),
  "ink.mid": fx(900, -7, (s) => jet(s, 0.66, 74), 2),
  "ink.big": fx(1300, -5.5, (s) => jet(s, 1, 56), 2, 0.5, 0.7),
  "cloud.flash": fx(1100, -9.5, (s) => { s.burst({ at: 0, dur: 0.05, type: "highpass", freq: 3000, attack: 0.0008, peak: 0.9 }); for (const [i, k] of [7, 10, 11, 13].entries()) s.glass(i * 0.012, note(D4, k), 0.8 - i * 0.08, 0.6); s.grains({ at: 0.04, span: 0.6, count: 26, dur: [0.004, 0.012], freq: [3500, 7500], q: 9, db: [-20, -8], accel: 1.5 }); }, 2),
  "cloud.ghost": fx(1500, -9.5, (s) => {
    // A breath with a note in it, and the note sagging.
    const n = s.noise(0, 1.2);
    for (const [f, a] of [[D4, 5], [up(D4, 3), 3.6], [up(D4, 10), 2.6]] as const) s.chain(n, s.filter("bandpass", f, 26, { to: f * 0.94, at: 0.3, until: 1.2 }), s.swell(0, 0.34, 0.2, 0.62, a));
    s.call(0, 1.2, [[0, up(D4, 7)], [0.4, up(D4, 10)], [1, D4]], 0.4);
  }, 2, 0.9, 0.8),
  "cloud.scald": fx(1100, -7.5, (s) => { s.burst({ at: 0, dur: 0.75, type: "highpass", freq: 3600, attack: 0.012, peak: 0.4 }); s.grains({ at: 0, span: 0.8, count: 90, dur: [0.003, 0.012], freq: [1500, 6000], q: 2, db: [-14, -1], accel: 1.35 }); s.boom(0, 88, 0.35, 0.5); s.bubbles(0.03, 0.7, 24, 300, 850, 0.5); }, 2),
  "cloud.plain": fx(760, -11, (s) => { s.rush(0, 0.6, 700, 180, 1, 0.3, 0.7); s.bubbles(0.1, 0.35, 5, 260, 520, 0.4); }, 2),
  // ---- the round
  // A kin puts itself in the way: a shell turned to the blow.
  block: fx(420, -6, (s) => { s.rush(0, 0.1, 420, 900, 0.6, 0.8); s.shell(0.05, 330, 0.12, 0.8); s.shell(0.085, 262, 0.14, 0.8); s.boom(0.05, 105, 0.13, 0.5); }),
  // One of hers sets out: a fin beats once, and the water it goes through; it is over as it lands, and the blow takes its place.
  "strike.goes": fx(490, -13, (s) => { s.rush(0, 0.12, 900, 380, 0.5, 0.3, 1.2); s.rush(0.1, 0.23, 360, 1700, 0.9, 0.88, 1.2); }, 3),
  "strike.light": fx(320, -3, (s) => { blow(s, 135, 0.13); }),
  "strike.mid": fx(480, -1, (s) => { blow(s, 92, 0.26); s.tone({ type: "triangle", freq: D3, to: D2, at: 0, dur: 0.24, peak: 0.4, attack: 0.002 }); }),
  "strike.heavy": fx(1100, 0, (s) => { s.press(0.01, 0.7, 0.75); blow(s, 60, 0.75); s.tone({ type: "triangle", freq: D3, to: D2 * 0.75, at: 0, dur: 0.6, peak: 0.6, attack: 0.002 }); s.grains({ at: 0.01, span: 0.3, count: 34, dur: [0.005, 0.02], freq: [350, 1600], q: 1.4, db: [-14, -4], accel: 1.5 }); s.bubbles(0.3, 0.55, 12, 220, 900, 0.35); }, 3, 0.6, 0.8),
  // On a kin: closer, and its shell gives.
  "blow.light": fx(320, -2, (s) => { s.boom(0, 150, 0.12, 0.8); s.shell(0, 410, 0.06, 0.5); s.grains({ at: 0, span: 0.07, count: 12, dur: [0.003, 0.009], freq: [900, 2600], q: 2, db: [-10, -2] }); }),
  "blow.heavy": fx(640, -0.5, (s) => { s.press(0.01, 0.42, 0.55); s.boom(0, 84, 0.34, 1); s.shell(0, 290, 0.1, 0.6); s.grains({ at: 0, span: 0.2, count: 34, dur: [0.004, 0.016], freq: [500, 2300], q: 1.8, db: [-9, 0], accel: 1.3 }); }),
  // It holds: one hard, whole note that rings.
  "guard.holds": fx(620, -5, (s) => { s.shell(0, D4, 0.42, 1); s.shell(0, up(D4, 7), 0.3, 0.5); s.boom(0, 112, 0.13, 0.6); }),
  // A heavy one: the same note an octave down, and the weight of it goes into her and through.
  "guard.heavy": fx(1000, 0, (s) => { s.press(0.01, 0.5, 0.6); s.boom(0, 74, 0.42, 1); s.shell(0, D4 / 2, 0.5, 1); s.shell(0, D4, 0.3, 0.8); s.grains({ at: 0, span: 0.16, count: 22, dur: [0.004, 0.014], freq: [500, 1900], q: 1.8, db: [-12, -2], accel: 1.3 }); }, 3, 0.55, 0.7),
  // It does not: the same shell breaks, and its note goes down with it.
  "guard.dies": fx(1000, -7, (s) => { s.shell(0, D4 * 0.94, 0.09, 0.9); s.boom(0, 80, 0.3, 0.8); s.grains({ at: 0.01, span: 0.26, count: 48, dur: [0.004, 0.02], freq: [600, 3400], q: 2.2, db: [-10, 0], accel: 1.4 }); s.tone({ type: "triangle", freq: D4 * 0.94, to: D2, at: 0.06, dur: 0.62, peak: 0.7, attack: 0.01 }); s.bubbles(0.3, 0.45, 8, 480, 1400, 0.35); }),
  // Maren herself: soft, close, and wrong in the ear after.
  "maren.light": fx(460, 1, (s) => { s.boom(0, 100, 0.22, 1); s.burst({ at: 0, dur: 0.12, type: "lowpass", freq: 700, attack: 0.002, peak: 0.8 }); for (const f of [466, 494]) s.tone({ type: "sine", freq: f, to: f * 0.9, at: 0.01, dur: 0.24, peak: 0.3, attack: 0.006 }); }),
  "maren.heavy": fx(1150, 4, (s) => { s.press(0.01, 0.75, 0.7); s.boom(0, 64, 0.55, 1.1); s.burst({ at: 0, dur: 0.3, type: "lowpass", freq: 520, attack: 0.002, peak: 1 }); for (const f of [466, 494, 622]) s.tone({ type: "sine", freq: f, to: f * 0.82, at: 0.02, dur: 0.8, peak: 0.26, attack: 0.02 }); heart(s, 0.5, 0.4); }, 2, 0.5, 0.7),
  // Under any blow that takes a quarter of whoever it lands on, and longer than it: all the water that it moved goes by, and comes to rest.
  "blow.deep": fx(2100, 1, (s) => { s.press(0.02, 1.5, 0.9); s.boom(0.015, 48, 1.25, 1, 0.1); s.rush(0.03, 1.7, 480, 95, 1, 0.1, 0.7); s.bubbles(0.5, 1.1, 11, 170, 620, 0.35); }, 2, 0.8, 1.1),
  heal: fx(900, -12, (s) => { for (const [i, st] of [0, 7, 12].entries()) s.chain(s.osc("triangle", up(D4, st), i * 0.1, 0.6), s.swell(i * 0.1, 0.18, 0.08, 0.32, 0.5)); s.bubbles(0.05, 0.5, 6, 500, 1500, 0.25); }, 2),
  // ---- the hunt
  // It draws back: the water goes toward it.
  "hunt.winds": fx(660, -9, (s) => { s.rush(0, 0.46, 160, 720, 1, 0.88, 1.1); s.voice(0, 0.46, D2 * 1.06, D2 * 1.5, 0.7, 4, 0.85); }, 2),
  // And again, out of the blow before it: shorter, and higher.
  "hunt.comes": fx(480, -11, (s) => { s.rush(0, 0.28, 240, 1100, 0.95, 0.86, 1.15); s.voice(0, 0.28, D2 * 1.4, D2 * 2.1, 0.45, 4, 0.8); }, 2),
  // Her own cards, each over as it lands. Something small draws back, and darts.
  "works.dart": fx(470, -12.5, (s) => { s.rush(0, 0.13, 1500, 800, 0.5, 0.4, 1.4); s.rush(0.12, 0.21, 900, 3400, 1, 0.88, 1.3); s.drop(0.02, up(D5, 5), 0.06, 0.35, 0.8); }),
  // An arm of hers: the water it winds up in, and the lash of it.
  "works.arm": fx(540, -12, (s) => { s.rush(0, 0.16, 420, 240, 0.7, 0.6); s.rush(0.12, 0.22, 260, 1700, 1, 0.9, 1); s.voice(0.02, 0.32, D3 * 0.75, D3 * 1.2, 0.35, 4, 0.8); }),
  // Drawn in, and let out all at once through a narrow place.
  "works.jet": fx(700, -13, (s) => { s.rush(0, 0.14, 900, 380, 0.6, 0.8, 1.2); s.rush(0.12, 0.4, 700, 2600, 1, 0.3, 0.8); s.burst({ at: 0.13, dur: 0.36, type: "highpass", freq: 3000, attack: 0.05, peak: 0.24 }); s.bubbles(0.16, 0.3, 10, 420, 1300, 0.35); }),
  // It comes up from under them.
  "works.boil": fx(700, -11.5, (s) => { s.rush(0, 0.42, 160, 1300, 1, 0.76, 0.7); s.bubbles(0.02, 0.5, 26, 150, 900, 0.7); s.voice(0, 0.34, D2, D2 * 1.4, 0.4, 5, 0.85); }),
  "works.quake": fx(820, -4.5, (s) => { s.voice(0, 0.4, D2 * 0.75, D2 * 0.95, 0.9, 6, 0.8); s.press(0.05, 0.6, 0.6); s.grains({ at: 0.02, span: 0.6, count: 70, dur: [0.006, 0.03], freq: [180, 900], q: 1.4, db: [-12, 0], accel: 1.3 }); s.boom(0.33, 52, 0.42, 0.9); }),
  "works.ink": fx(680, -12, (s) => { s.rush(0, 0.42, 520, 170, 1, 0.7, 0.8); s.voice(0.02, 0.36, D3 * 0.8, D3 * 0.62, 0.45, 4, 0.7); s.bubbles(0.2, 0.3, 7, 240, 420, 0.35); }),
  // What it lands with, over the hit itself: teeth, a wet slap, and what boils off.
  "works.snap": fx(320, -7, (s) => { s.shell(0, 980, 0.035, 0.7); s.bite(0.004, 0.09, 0.8); }),
  "works.slap": fx(260, -2, (s) => { s.burst({ at: 0, dur: 0.07, type: "bandpass", freq: 900, to: 260, q: 0.9, attack: 0.001, peak: 1 }); s.boom(0, 120, 0.13, 0.7); s.grains({ at: 0.02, span: 0.12, count: 14, dur: [0.004, 0.014], freq: [500, 1900], q: 3, db: [-14, -3] }); }),
  "works.hiss": fx(620, -8.5, (s) => { s.boom(0, 150, 0.1, 0.6); s.burst({ at: 0, dur: 0.5, type: "highpass", freq: 3400, attack: 0.003, peak: 0.45 }); s.bubbles(0.02, 0.42, 14, 320, 900, 0.5); }),
  "hunt.eats": fx(880, -10, (s) => { s.voice(0, 0.4, 66, 58, 0.5, 7, 0.3); s.bite(0.02, 0.13, 0.6); s.glup(0.14, 92, 0.24, 1.5); s.glup(0.36, 78, 0.26, 1.2); }),
  "hunt.grows": fx(1020, -10, (s) => { s.voice(0, 0.75, D2, D2 * 1.5, 1.1, 8, 0.7); s.voice(0, 0.75, D2 * 1.06, D2 * 1.6, 0.7, 6, 0.75); s.rush(0, 0.7, 180, 520, 0.5, 0.8); }, 2),
  // More of them: dark flicks closing in.
  "kin.comes": fx(740, -10, (s) => { for (let i = 0; i < 6; i++) s.rush(i * s.vary(0.055, 0.2), 0.12, 300 + i * 70, 800 + i * 120, 0.45 + i * 0.09, 0.6, 1.6); s.tone({ type: "triangle", freq: up(D3, 1), to: D3, at: 0.27, dur: 0.24, peak: 0.6, attack: 0.02 }); }),
  "stage.circles": fx(2300, -8, (s) => s.call(0, 2, [[0, 196], [0.4, 262], [1, 165]], 1), 1, 0.9, 1),
  "stage.hunts": fx(2500, -5.5, (s) => { s.call(0, 2, [[0, 175], [0.35, 311], [0.7, 277], [1, 147]], 1); s.voice(0.2, 1.7, D2, D2 * 1.06, 0.7, 5, 0.6); heart(s, 0.5, 0.7); heart(s, 1.35, 0.8); }, 1, 0.8, 1),
  // Frenzy: two notes that cannot stand together getting louder, a heart that runs, and a cry over it.
  "stage.frenzy": fx(3700, -1, (s) => {
    for (const [f, a] of [[D2, 1], [D2 * 1.06, 0.9], [D2 * 1.5, 0.5], [D2 * 2.12, 0.45]] as const) s.voice(0, 3.1, f, f * 1.03, a, 11, 0.78);
    let at = 0;
    for (let i = 0; i < 9 && at < 2.7; i++) {
      heart(s, at, 0.45 + i * 0.07);
      at += 0.62 * 0.86 ** i;
    }
    s.call(1.05, 1.9, [[0, 311], [0.45, 622], [0.62, 587], [1, 208]], 0.5);
    s.rush(0, 2.6, 180, 1500, 0.6, 0.9);
    s.boom(2.42, 44, 0.9, 1.1);
    s.press(2.44, 1, 0.7);
  }, 1, 0.5, 1),
  // Carmine rises again: the water drawn in, a blow, and the court's low chord opening.
  second: fx(4800, 0, (s) => {
    s.rush(0, 1.05, 120, 1500, 0.9, 0.96, 0.8);
    s.boom(1.05, 42, 1.4, 1.3);
    s.press(1.07, 1.5, 0.7);
    s.burst({ at: 1.05, dur: 0.5, type: "lowpass", freq: 900, attack: 0.002, peak: 0.8 });
    for (const [f, a] of [[D2, 1], [up(D2, 7), 0.7], [up(D2, 13), 0.7], [up(D2, 19), 0.4]] as const) s.voice(1.15, 3.2, f * 0.944, f, a, 9, 0.4);
    s.call(1.5, 2.7, [[0, 117], [0.3, 233], [0.55, 220], [1, 73]], 0.8);
    s.grains({ at: 1.1, span: 2.2, count: 80, dur: [0.004, 0.014], freq: [900, 2600], q: 3, db: [-24, -12] });
  }, 1, 0.6, 1.2),
  // The kin scatter: flicks quicker and further, and quiet.
  flee: fx(1500, -8, (s) => { for (let i = 0; i < 16; i++) { const u = i / 16; s.rush(1.1 * u ** 0.8, 0.11, 700 + 900 * u, 1500 + 1700 * u, 0.9 * (1 - u) ** 1.3 + 0.05, 0.4, 1.5); } s.bubbles(0.1, 0.9, 12, 500, 1900, 0.35); }, 1, 0.7, 0.7),
  // It goes under, and there is only its air coming up.
  "hunt.rests": fx(1420, -11, (s) => { s.rush(0, 0.7, 640, 110, 0.9, 0.2, 0.7); s.tone({ type: "triangle", freq: D3, to: D2, at: 0.05, dur: 0.5, peak: 0.5, attack: 0.05 }); s.bubbles(0.45, 0.7, 8, 260, 760, 0.45); }, 2, 0.7, 0.8),
  // One of the shoal rolls over: its light note goes out from under the others.
  "hunt.fewer": fx(640, -9, (s) => { for (const [i, k] of [9, 7, 4].entries()) s.drop(i * 0.075, note(D4, k), 0.12, 0.8 - i * 0.12, 0.84); s.rush(0.12, 0.34, 700, 200, 0.45, 0.25); }),
  // A ring of bubbles drawn in: from all round, and shut.
  "hunt.ring": fx(1330, -8, (s) => { s.bubbles(0, 0.85, 34, 380, 2300, 0.6); s.rush(0, 0.85, 260, 2100, 0.8, 0.85, 0.8); s.glup(0.74, 130, 0.22, 1.2); }, 2, 0.5, 0.6),
  // Its tail comes over like a whip, and cracks.
  "hunt.tail": fx(560, -3, (s) => { s.rush(0, 0.24, 260, 3600, 1, 0.94, 1.2); s.burst({ at: 0.22, dur: 0.05, type: "highpass", freq: 2200, attack: 0.0006, peak: 1 }); s.boom(0.22, 96, 0.2, 0.8); s.grains({ at: 0.23, span: 0.16, count: 16, dur: [0.003, 0.01], freq: [900, 3600], q: 2, db: [-16, -5] }); }),
  // Full to the teeth: it rolls over, lets go of what will not stay down, and swims off up to the light.
  "hunt.away": fx(2500, -6.5, (s) => { s.voice(0, 0.62, 74, 50, 1.3, 10, 0.55); s.glup(0.3, 84, 0.34, 1.3); s.bubbles(0.35, 0.9, 20, 180, 900, 0.6); s.rush(0.85, 1.4, 180, 1500, 0.9, 0.35, 0.7); for (const [i, st] of [0, 7, 12].entries()) s.chain(s.osc("triangle", up(D3, st), 1.1 + i * 0.1, 1.1), s.swell(1.1 + i * 0.1, 0.35, 0.15, 0.55, 0.3)); }, 1, 0.6, 0.9),
  // His sword goes in to the hilt and breaks: bone and steel, cracked; nothing at all for a moment; and then the water starts to run.
  "boss.sword": fx(2060, 4.5, (s) => {
    s.rush(0, 0.09, 700, 3800, 0.9, 0.96, 1.3);
    s.boom(0.08, 58, 0.34, 1.2, 1);
    s.burst({ at: 0.08, dur: 0.04, type: "highpass", freq: 2600, attack: 0.0005, peak: 1 });
    for (const [f, a, d] of [[311, 0.9, 0.5], [523, 0.8, 0.42], [1247, 0.55, 0.3]] as const) s.shell(0.082, f, d, a);
    s.shell(0.13, 830, 0.16, 0.6);
    s.grains({ at: 0.09, span: 0.2, count: 34, dur: [0.002, 0.009], freq: [1400, 5200], q: 3, db: [-14, -3] });
    s.press(0.1, 0.5, 0.6);
    // The blade turns over in the water, and rings as it is caught.
    for (const [i, at] of [0.56, 0.68, 0.79, 0.89].entries()) s.rush(at, 0.09, 1600 + 260 * i, 600, 0.36 + 0.06 * i, 0.4, 2);
    s.glass(0.98, up(D4, 12), 0.6, 0.55);
    s.glass(0.99, up(D4, 19), 0.5, 0.35);
    for (let i = 0; i < 9; i++) s.rush(1.05 + 0.085 * i, 0.12, 420 + 50 * i, 1500, 0.2 + 0.05 * i, 0.3, 1.1);
  }, 1, 0.45, 0.8),
  // His own blood: teeth go in, and it bursts out of him and rolls away to the edges of the water; then all round, the flicks of tails, quicker and closer, over two low notes that will not sit together.
  "boss.mad": fx(2700, -1.5, (s) => {
    s.bite(0, 0.1, 1);
    s.boom(0.05, 46, 1.2, 1.3);
    s.press(0.07, 1.5, 0.8);
    s.rush(0.04, 1.7, 2300, 110, 1, 0.07, 0.6);
    s.bubbles(0.12, 0.9, 30, 180, 1100, 0.6);
    for (let i = 0; i < 22; i++) {
      const u = i / 22;
      s.rush(0.5 + 1.7 * u ** 0.62, 0.1, 620 + 900 * s.rng(), 1700 + 1500 * u, 0.16 + 0.62 * u, 0.4, 1.7);
    }
    for (const [at, d] of [[1.62, 0.7], [1.86, 0.8], [2.04, 1]] as const) s.bite(at, 0.06, 0.55 * d);
    s.voice(0.3, 2.2, D2 * 0.944, D2, 1, 7, 0.45);
    s.voice(0.5, 2, D2 * 1.06, D2 * 1.03, 0.8, 9, 0.5);
  }, 1, 0.55, 1.1),
  // Her lamp: a filament's rise, a pop, and the dark that comes down after it, with all their air going out past her teeth.
  "boss.dark": fx(2600, -2, (s) => {
    s.tone({ type: "sine", freq: 935, to: 1450, at: 0, dur: 0.27, peak: 0.5, attack: 0.16 });
    s.tone({ type: "sine", freq: 940, to: 1465, at: 0, dur: 0.27, peak: 0.34, attack: 0.16 });
    s.burst({ at: 0.27, dur: 0.02, type: "highpass", freq: 3000, attack: 0.0005, peak: 0.9 });
    s.glass(0.275, 2200, 0.12, 0.4);
    s.boom(0.29, 40, 1.2, 1.2, 0.3);
    s.press(0.3, 1.2, 0.7);
    s.tone({ type: "triangle", freq: D3 * 1.5, to: D2 * 0.5, at: 0.29, dur: 1.3, peak: 0.6, attack: 0.01 });
    s.bubbles(0.52, 0.5, 26, 240, 1700, 0.55);
    s.rush(0.5, 0.5, 260, 1600, 0.6, 0.3, 0.8);
    s.voice(0.8, 1.6, D2 * 0.944, D2 * 0.89, 1, 5, 0.4);
  }, 1, 0.6, 1.2),
  // Long teeth come together behind somebody, one after another, and it has gone down no further than that.
  "boss.jaws": fx(620, -5, (s) => { s.rush(0, 0.24, 1100, 240, 0.7, 0.8, 1); s.boom(0.27, 88, 0.2, 0.8, 0.4); for (const [i, f] of [620, 740, 560, 830, 690].entries()) s.shell(0.265 + i * 0.024, f, 0.09, 0.62 - i * 0.06); s.bubbles(0.36, 0.18, 4, 500, 1100, 0.3); }, 2),
  // An arm across the water, the suckers taking hold, and down.
  "boss.meal": fx(1080, -7, (s) => { s.rush(0, 0.2, 300, 1700, 0.6, 0.85, 1.4); for (let i = 0; i < 6; i++) s.drop(0.2 + i * 0.022, 420 + 70 * i, 0.03, 0.6, 0.7); s.rush(0.3, 0.3, 1300, 280, 0.55, 0.5, 1); s.bite(0.58, 0.09, 0.6); s.glup(0.64, 84, 0.24, 1.6); }, 2),
  // An arm of hers comes across, takes hold sucker after sucker, draws shut and does not let go.
  "boss.holds": fx(980, -7, (s) => {
    s.rush(0, 0.24, 280, 1500, 0.7, 0.85, 1.3);
    for (let i = 0; i < 8; i++) s.drop(0.2 + 0.3 * (i / 8) ** 0.85, 980 * 0.86 ** i, 0.045, 0.85 - i * 0.05, 0.7);
    s.boom(0.5, 92, 0.24, 0.8, 0.3);
    s.voice(0.46, 0.44, D2 * 1.5, D2 * 1.68, 0.8, 15, 0.3);
    s.glup(0.52, 118, 0.22, 0.9);
  }),
  // One arm opens, and a small one falls out of it with a yelp; then all the others come round together, suckers by the dozen, and shut, and her heart is there.
  "boss.closes": fx(3000, -2, (s) => {
    s.glup(0, 96, 0.26, 1.2);
    s.call(0.12, 0.5, [[0, up(D5, 3)], [0.35, up(D5, 8)], [1, up(D4, 7)]], 0.5);
    s.drop(0.6, 300, 0.12, 0.8, 0.7);
    s.bubbles(0.2, 0.5, 9, 420, 1500, 0.4);
    s.rush(0.55, 0.8, 170, 1900, 1, 0.94, 0.8);
    for (let i = 0; i < 34; i++) s.drop(0.66 + 0.68 * (i / 34) ** 0.7, s.vary(1000 - 17 * i, 0.12), 0.04, 0.3 + 0.014 * i, 0.7);
    s.boom(1.36, 44, 1, 1.3, 0.5);
    s.press(1.37, 1.1, 0.8);
    for (const [f, a] of [[D2, 1], [D2 * 1.06, 0.8], [D2 * 1.5, 0.6]] as const) s.voice(1.2, 1.6, f * 0.92, f * 1.05, a, 13, 0.3);
    heart(s, 1.95, 0.8);
    heart(s, 2.5, 0.9);
  }, 1, 0.5, 1),
  // Three noses draw it in, one after another.
  "hunt.smells": fx(940, -10, (s) => { for (let i = 0; i < 3; i++) s.rush(i * 0.13, 0.26, 420, 2300, 0.7, 0.86, 1); s.bubbles(0.1, 0.5, 9, 420, 1300, 0.4); s.glup(0.5, 120, 0.2, 0.9); }),
  // Long thin arms draw back all together, and creak.
  "hunt.arms": fx(740, -10.5, (s) => { s.voice(0, 0.5, 92, 150, 0.8, 16, 0.4); s.rush(0, 0.5, 300, 1500, 0.7, 0.8, 0.9); for (let i = 0; i < 5; i++) s.drop(0.08 + i * 0.075, note(D4, i * 2), 0.07, 0.4, 0.9); }),
  // It goes in with a soft thud, the mud closes, and there was nobody there.
  "hunt.mud": fx(820, -9, (s) => { s.boom(0, 74, 0.2, 0.8); s.rush(0, 0.6, 900, 130, 0.9, 0.12, 0.6); s.glup(0.16, 96, 0.3, 1.1); s.bubbles(0.24, 0.5, 7, 200, 620, 0.5); }),
  // It draws the water in, and all of it goes out behind it at once: a thud, a long rush that is soon far off, and ink that boils where it was.
  "hunt.jets": fx(1300, -9, (s) => { s.rush(0, 0.09, 420, 2700, 0.7, 0.92, 1.2); s.boom(0.08, 82, 0.26, 1.1, 0.7); s.rush(0.08, 0.72, 2600, 170, 1, 0.05, 0.8); s.glup(0.14, 118, 0.28, 1.1); s.bubbles(0.2, 0.95, 22, 190, 980, 0.6); }, 1, 0.4),
  // It lets go of its last breath, turns, and all that weight goes straight up to the light.
  "hunt.air": fx(2600, -7.5, (s) => { s.glup(0, 110, 0.3, 1.1); s.bubbles(0.1, 1.4, 26, 220, 1400, 0.6); s.voice(0.2, 0.9, 62, 96, 0.9, 8, 0.45); s.rush(0.8, 1.4, 160, 2100, 1, 0.5, 0.7); s.call(1, 1.2, [[0, 98], [0.5, 165], [1, 294]], 0.6); }, 2, 0.6, 0.9),
  // ---- the run
  // Over the edge: the plunge, its weight, and her air going up.
  "fight.start": fx(1900, -7, (s) => { s.rush(0, 1.2, 2100, 170, 1, 0.12, 0.6); s.boom(0.02, 58, 0.8, 0.9); s.bubbles(0.2, 1.2, 24, 260, 1500, 0.5); s.tone({ type: "triangle", freq: D3, at: 0.1, dur: 1.2, peak: 0.35, attack: 0.2 }); }, 1, 0.6, 1),
  // The hunter goes down past them, and it is light again.
  "fight.won": fx(3400, -7.5, (s) => { s.call(0, 1.2, [[0, 165], [0.3, 147], [1, 49]], 0.9); s.boom(0.9, 50, 0.7, 0.5); for (const [i, st] of [0, 7, 12, 14, 19].entries()) s.chain(s.osc("triangle", up(D3, st), 0.95 + i * 0.09, 2), s.swell(0.95 + i * 0.09, 0.45, 0.3, 1.1, 0.34)); for (const [i, st] of [0, 7, 12, 14, 19, 24].entries()) s.drop(1.15 + i * 0.1, up(D4, st), 0.24, 0.55, 1.06); s.glass(1.78, up(D5, 24), 1, 0.25); }, 1, 0.6, 1.1),
  // The eggs hatch in the whale's jaw: a whale's phrase, and hundreds of small drops round it.
  "run.won": fx(6200, -4, (s) => {
    for (const [i, st] of [-12, 0, 7, 12, 14, 21, 24].entries()) s.chain(s.osc("triangle", up(D3, st), i * 0.22, 5.6 - i * 0.22), s.swell(i * 0.22, 1.2, 1.4, 2.6, 0.3));
    s.call(0.5, 2.6, [[0, D3], [0.3, up(D3, 7)], [0.6, up(D3, 9)], [1, up(D3, 4)]], 0.6);
    for (let i = 0; i < 60; i++) s.drop(0.8 + 3.9 * (i / 60) ** 0.8, up(D4, [0, 2, 7, 9, 12, 14, 19, 21, 24, 26][Math.floor(s.rng() * 10)]!), 0.14, s.between(0.08, 0.32), 1.1);
  }, 1, 0.7, 1.4),
  // Where her road ended: one low call, far off, and nothing after it.
  "run.lost": fx(4200, -9, (s) => { s.call(0.2, 2.8, [[0, 73], [0.3, 87], [0.7, 82], [1, 65]], 0.9); s.voice(0.3, 3.2, D2, D2 * 0.98, 0.5, 5, 0.6); s.rush(0, 3.4, 260, 160, 0.4, 0.5, 0.6); }, 1, 0.9, 1.4),
  shuffle: fx(860, -13, (s) => { for (let i = 0; i < 9; i++) s.rush(i * 0.062, 0.12, 700 + 260 * Math.sin(i * 1.1), 1500 + 500 * Math.sin(i * 1.1 + 1), 0.7, 0.5, 1.3); s.bubbles(0.1, 0.5, 8, 420, 1100, 0.35); }, 2),
  "card.gain": fx(760, -12, (s) => { s.drop(0, up(D4, 7), 0.13, 0.8, 1.1); s.drop(0.09, up(D5, 3), 0.16, 0.8, 1.1); s.glass(0.18, up(D5, 12), 0.44, 0.4); }, 2),
  // Through a hoop: the water rushes by, and three notes go up with it.
  "card.through": fx(620, -12, (s) => { s.rush(0, 0.42, 500, 2900, 0.7, 0.6, 1.2); for (const [i, st] of [0, 5, 9].entries()) s.drop(0.06 + i * 0.11, up(D4, st), 0.1, 0.5 + 0.1 * i, 1.1); s.bubbles(0.08, 0.36, 8, 500, 1500, 0.3); }, 2),
  // One that goes back to the others: a drop, and the water shut over it.
  "card.home": fx(420, -12.5, (s) => { s.drop(0, up(D4, 7), 0.12, 0.8, 1.15); s.rush(0.01, 0.16, 2200, 900, 0.35, 0.3); s.drop(0.085, up(D5, 2), 0.09, 0.35, 1.1); }, 2),
  "card.better": fx(1050, -10.5, (s) => { for (const [i, st] of [0, 7, 12, 19].entries()) s.glass(i * 0.1, up(D5, st), 0.5, 0.6); s.rush(0, 0.5, 700, 2600, 0.35, 0.8); }, 1),
  "card.gone": fx(620, -10, (s) => { s.drop(0, up(D4, 7), 0.13, 0.8, 0.8); s.drop(0.11, D4, 0.2, 0.8, 0.7); s.rush(0, 0.4, 900, 260, 0.45, 0.3); }, 1),
  // What was hers to win comes up out of the sand: a stir, and three things that slip out of it.
  "won.out": fx(760, -11.5, (s) => { s.rush(0, 0.5, 260, 1100, 0.6, 0.5, 0.9); s.grains({ at: 0.01, span: 0.22, count: 22, dur: [0.004, 0.012], freq: [900, 3200], q: 2, db: [-20, -9], accel: 0.6 }); for (const [i, st] of [0, 5, 9].entries()) s.drop(0.03 + i * 0.09, up(D4, st - 5), 0.11, 0.7 + 0.1 * i, 1.35); s.bubbles(0.05, 0.42, 10, 380, 1200, 0.35); }, 2),
  "catch.in": fx(480, -10, (s) => clinks(s, 5, 2, 1)),
  "catch.out": fx(420, -11, (s) => clinks(s, 3, 5, -2)),
  // Something of hers to keep: a shell that rings like a bell.
  keepsake: fx(1500, -10, (s) => { s.shell(0, D5, 1.1, 0.7); s.shell(0.14, up(D5, 7), 1, 0.45); s.glass(0.14, up(D5, 12), 0.9, 0.3); }, 1, 0.6, 0.8),
  day: fx(760, -12.5, (s) => { for (const [i, st] of [12, 7, 0].entries()) s.drop(i * 0.11, up(D4, st), 0.15, 0.7, 0.9); s.rush(0, 0.55, 900, 300, 0.5, 0.35); }, 2),
  // A whole depth further: the note goes down out of hearing and the weight comes on.
  "act.down": fx(3600, -6.5, (s) => { s.call(0, 3, [[0, 294], [0.4, 196], [1, 73]], 0.8); s.rush(0, 3.1, 1100, 110, 0.9, 0.25, 0.6); s.boom(2, 46, 1.1, 0.8); s.bubbles(0.1, 2, 26, 300, 1300, 0.35); }, 1, 0.7, 1.3),
  // The hand is full: a dull knock, twice.
  "ui.full": fx(260, -2, (s) => { s.shell(0, 150, 0.05, 0.9); s.shell(0.09, 138, 0.06, 0.8); }, 1),
};

// Her hand on the page. It lies under everything the hunt says: a sucker closing on a thing or letting go of it, a small
// shell, and the water a card or a page moves. None of them has a note to remember, for they come forty a minute, and the
// thing touched is in the first few milliseconds, so what a press sets off is heard whole behind it.
const HAND: { readonly [K in Hand]: Patch } = {
  // The smallest bubble there is, under a pointer passing: over the music's own notes, which would hide it lower down.
  "ui.over": fx(46, -12.5, (s) => { s.drop(0, s.vary(1330, 0.08), 0.034, 1, s.between(1.12, 1.32)); s.burst({ at: 0, dur: 0.018, type: "bandpass", freq: 2300, q: 1.1, attack: 0.004, peak: 0.22 }); }, 3, 0),
  // A card of her hand comes up out of the sand (client/raised.tsx), and some of it runs off: as short as that, for the pointer goes along the row.
  "ui.sand": fx(48, -15, (s) => { s.grains({ at: 0, span: 0.034, count: 18, dur: [0.002, 0.007], freq: [1300, 4200], q: 1.6, db: [-15, -5], accel: 0.6 }); s.burst({ at: 0, dur: 0.022, type: "bandpass", freq: s.vary(620, 0.1), q: 0.8, attack: 0.005, peak: 0.3 }); }, 3, 0),
  // One sucker on a shell.
  "ui.press": fx(150, -2, (s) => { s.drop(0, s.vary(590, 0.05), 0.055, 1, 1.32); s.burst({ at: 0, dur: 0.016, type: "bandpass", freq: 1700, q: 0.9, attack: 0.0015, peak: 0.45 }); }, 3, 0.35, 0.12),
  // The same with an arm behind it: it goes on from here.
  "ui.go": fx(280, -5, (s) => { s.drop(0, s.vary(440, 0.04), 0.09, 0.9, 1.3); s.boom(0, 142, 0.1, 0.5, 0.35); s.rush(0.01, 0.16, 560, 1350, 0.42, 0.4); }, 3, 0.4, 0.18),
  // A card comes up out of the row, and the water after it: a sucker lets go. Put back, the same the other way.
  "ui.lift": fx(270, -8, (s) => { s.rush(0, 0.15, 460, 1750, 0.8, 0.5, 1.2); s.drop(0.022, s.vary(392, 0.04), 0.075, 0.85, 1.5); }, 3, 0.35, 0.16),
  "ui.back": fx(270, -8, (s) => { s.rush(0, 0.15, 1650, 430, 0.8, 0.3, 1.2); s.drop(0.05, s.vary(392, 0.04), 0.085, 0.8, 0.66); }, 3, 0.35, 0.16),
  // Something carried is let go where it is to be, and the water closes over it.
  "ui.put": fx(250, -7, (s) => { s.drop(0, s.vary(262, 0.04), 0.075, 0.95, 1.42); s.rush(0.01, 0.15, 1000, 480, 0.4, 0.25); s.drop(0.055, s.vary(524, 0.04), 0.04, 0.3, 1.2); }, 3, 0.4, 0.18),
  // A finger on wet sand, and the current that carries the thing back (client/carried.ts).
  "ui.refused": fx(340, -5, (s) => { s.boom(0, 128, 0.14, 0.8, 0); s.burst({ at: 0, dur: 0.09, type: "lowpass", freq: 640, attack: 0.006, peak: 0.9 }); s.rush(0.05, 0.22, 380, 1050, 0.5, 0.42, 1); }, 2, 0.3, 0.14),
  // The great fish shuts his mouth a finger's breadth, and that is his No: teeth on teeth, dull, and the water between them pressed out.
  "ui.teeth": fx(260, -6, (s) => { s.boom(0, 104, 0.09, 0.7, 0.25); for (const [i, f] of [262, 338, 291, 402].entries()) s.shell(i * 0.007, f, 0.045, 0.75 - i * 0.12); s.rush(0.012, 0.16, 620, 210, 0.5, 0.15, 0.9); }, 3, 0.35, 0.16),
  // Time goes the other way: the water draws in first, and the sucker closes last.
  "ui.undo": fx(380, -7, (s) => { s.rush(0, 0.2, 1500, 380, 0.75, 0.86, 1.1); s.drop(0.165, s.vary(560, 0.03), 0.1, 0.95, 0.55); }, 2, 0.35, 0.18),
  // She pushes off the ledge.
  "ui.start": fx(620, -6.5, (s) => { s.boom(0, 82, 0.26, 1, 0.4); s.drop(0, 206, 0.15, 0.6, 1.35); s.rush(0.02, 0.36, 1150, 260, 0.5, 0.2, 0.8); s.bubbles(0.12, 0.3, 5, 360, 950, 0.3); }, 2, 0.45, 0.28),
  // The turn goes out of her hands: the weight of it, a shell shut, and every sucker letting go at once.
  "ui.end": fx(560, -6, (s) => { s.boom(0, 66, 0.3, 1.1, 0.35); s.shell(0, 164, 0.09, 0.4); for (const [i, f] of [250, 310, 385, 480].entries()) s.drop(0.03 + i * 0.026, s.vary(f, 0.04), 0.06, 0.42 - i * 0.06, 1.35); s.rush(0.02, 0.32, 850, 210, 0.45, 0.2, 0.8); }, 2, 0.45, 0.24),
  // A drawer: water let in, and pressed out again.
  "ui.open": fx(430, -8, (s) => { s.rush(0, 0.3, 330, 1300, 1, 0.55, 0.9); s.drop(0.2, s.vary(440, 0.04), 0.08, 0.35, 1.3); }, 2, 0.45, 0.24),
  "ui.close": fx(380, -9, (s) => { s.rush(0, 0.24, 1300, 330, 1, 0.3, 0.9); s.boom(0.16, 128, 0.09, 0.35, 0); }, 2, 0.45, 0.2),
  // The title's words change, and nothing else of it.
  "ui.turn": fx(480, -9, (s) => s.rush(0, 0.36, 420, 980, 1, 0.5, 0.8), 2, 0.5, 0.26),
  // One picture of the story sinks into the next.
  "ui.picture": fx(1250, -7.5, (s) => { s.rush(0, 0.95, 620, 260, 1, 0.42, 0.7); s.bubbles(0.3, 0.45, 5, 320, 780, 0.2); s.chain(s.osc("triangle", D3, 0.02, 0.95), s.swell(0.02, 0.4, 0.05, 0.5, 0.2)); }, 3, 0.6, 0.5),
  // A page of water passes over: down, long and darker as it goes, and up, shorter and into the light.
  "ui.down": fx(1650, -7, (s) => { s.rush(0, 1.2, 1500, 190, 1, 0.3, 0.6); s.rush(0.12, 1, 420, 120, 0.55, 0.45, 0.7); s.bubbles(0.3, 0.7, 8, 300, 1000, 0.24); }, 2, 0.6, 0.6),
  // Down to the slope: the water goes by, and its stops come up one below another as the light gets to them (client/slope.tsx `DOWN_MS`).
  "ui.slope": fx(1900, -7.5, (s) => { s.rush(0, 1.2, 1500, 190, 1, 0.3, 0.6); s.rush(0.12, 1, 420, 120, 0.5, 0.45, 0.7); for (let i = 0; i < 12; i++) s.drop(0.1 + i * 0.068, note(D4, 9 - i) * s.between(0.99, 1.01), 0.06 + i * 0.004, 0.34 - i * 0.012, 1.3); s.boom(0.98, 70, 0.4, 0.4, 0.15); }, 2, 0.6, 0.7),
  "ui.up": fx(900, -8.5, (s) => { s.rush(0, 0.62, 290, 1650, 1, 0.55, 0.6); s.bubbles(0.18, 0.36, 6, 480, 1500, 0.22); }, 2, 0.55, 0.45),
  // Down from the page to the whale: the water goes by, she sinks with a long breath out, and her last air goes up.
  "ui.whale": fx(3600, -7, (s) => { s.rush(0, 1.2, 1500, 190, 1, 0.3, 0.6); s.call(0.7, 2.5, [[0, 185], [0.3, 220], [1, 78]], 1.1); s.bubbles(0.5, 2.2, 16, 240, 980, 0.24); s.rush(1, 2.2, 240, 90, 0.4, 0.4, 0.7); }, 2, 0.8, 1),
  // A great slow body comes past, one beat of its tail behind it.
  "ui.hollis": fx(2500, -7, (s) => { s.rush(0, 0.95, 620, 260, 1, 0.42, 0.7); s.rush(0.3, 1.6, 130, 330, 0.8, 0.55, 0.8); s.chain(s.osc("triangle", D3, 0.1, 1.9), s.swell(0.1, 0.7, 0.2, 1, 0.24)); s.chain(s.osc("sine", up(D2, 7), 0.3, 1.9), s.swell(0.3, 0.7, 0.2, 1, 0.3)); s.boom(1.25, 58, 0.4, 0.45, 0.1); }, 2, 0.7, 0.8),
  // Carmine draws himself up and flashes (skin/story/carmine.ts `FLUSH`: 800 ms after he is there), and the flash runs on through his pack.
  "ui.pack": fx(2300, -6.5, (s) => { s.rush(0, 0.8, 520, 240, 0.8, 0.4, 0.7); s.voice(0.15, 0.7, D2, D2 * 1.5, 0.7, 6, 0.88); s.boom(0.8, 74, 0.34, 0.9, 0.4); s.voice(0.8, 0.6, D2 * 1.5, D2 * 1.06, 0.55, 12, 0.08); s.grains({ at: 0.92, span: 0.6, count: 54, dur: [0.004, 0.014], freq: [1100, 3600], q: 5, db: [-20, -9] }); s.rush(0.9, 0.9, 700, 2100, 0.35, 0.4, 0.8); }, 2, 0.6, 0.7),
};

// A place she stops at while nothing is pressed. Each lies under the smallest press of her hand, and the music is heard
// through it: it is noticed as the water is, and only after a while.
const MURMUR: { readonly [K in Murmur]: Patch } = {
  // A cleaner shrimp picks at a tooth: its claws, dry and tiny, a few at a time and never in step.
  "place.picks": fx(900, -20, (s) => { for (let i = 0, at = 0; i < 7; i++) { s.shell(at, s.between(1050, 1600), 0.018, s.between(0.4, 1)); at += i % 3 === 2 ? s.between(0.14, 0.3) : s.between(0.035, 0.09); } }, 3, 0.7, 0.4),
  // A wrasse takes something off a tooth, twice, and turns.
  "place.nips": fx(620, -18, (s) => { s.shell(0, s.vary(760, 0.08), 0.035, 0.8); s.bite(0.01, 0.035, 0.5); s.shell(s.between(0.13, 0.2), s.vary(690, 0.08), 0.035, 0.6); s.rush(0.26, 0.2, 900, 2100, 0.35, 0.4, 1.2); }, 3, 0.6, 0.4),
  // The one whose mouth it is breathes: a great deal of water, in and out again.
  "place.jaw": fx(3900, -21, (s) => { s.rush(0, 1.9, 120, 300, 1, 0.6, 0.7); s.rush(1.8, 2, 280, 95, 0.9, 0.3, 0.7); s.bubbles(2.1, 0.9, 5, 260, 620, 0.12); }, 2, 0.6, 0.8),
  "place.bubbles": fx(1300, -16, (s) => { for (let i = 0, at = 0, f = s.between(560, 680); i < 5; i++) { s.drop(at, f, s.between(0.05, 0.08), 0.9 - i * 0.13, 1.4); at += s.between(0.08, 0.26); f *= s.between(1.08, 1.26); } }, 3, 0.8, 0.7),
  // A hoop of the yard swings on its cord and touches the next.
  "place.hoop": fx(700, -17, (s) => { s.shell(0, s.vary(330, 0.05), 0.09, 0.8); s.shell(s.between(0.16, 0.24), s.vary(415, 0.05), 0.07, 0.35); s.rush(0, 0.4, 380, 800, 0.2, 0.5); }, 3, 0.7, 0.5),
  // Something in the hoard slips a little and lies still: shell on shell, and a coin after it.
  "place.settles": fx(1100, -20, (s) => { s.shell(0, s.vary(520, 0.1), 0.06, 0.8); s.shell(s.between(0.09, 0.15), s.vary(870, 0.1), 0.05, 0.5); s.glass(s.between(0.24, 0.34), s.vary(1470, 0.05), 0.22, 0.3); s.grains({ at: 0.05, span: 0.5, count: 16, dur: [0.004, 0.012], freq: [900, 2600], q: 4, db: [-18, -8] }); }, 3, 0.7, 0.5),
  // The old one shifts on his doorstep: suckers let go one after another.
  "place.old": fx(1500, -19, (s) => { s.rush(0, 1.2, 150, 260, 0.8, 0.5, 0.8); for (let i = 0; i < 4; i++) s.drop(0.25 + i * s.between(0.07, 0.12), s.vary(210 + 28 * i, 0.06), 0.06, 0.45 - i * 0.07, 1.3); }, 3, 0.6, 0.6),
  // Very far off, one of the great ones calls, and is not answered.
  "place.whale": fx(5200, -17, (s) => { s.call(0, 2.6, [[0, 165], [0.35, 196], [1, 110]], 0.8); s.call(2.3, 2, [[0, 131], [0.5, 123], [1, 87]], 0.45); }, 3, 1.2, 1.6),
};

export const PATCHES = {
  ...(Object.fromEntries(
    LADDERS.flatMap((l) => {
      const { ms, level, base, draw } = RUNG[l];
      return RUNGS.map((r) => [rungOf(l, r), fx(ms, level, (s) => draw(s, note(base, r)), 1)] as const);
    }),
  ) as Readonly<Record<PelagicSound, Patch>>),
  ...GATHER,
  ...ONE,
  ...END,
  ...LOOM,
  ...HAND,
  ...MURMUR,
} as Readonly<Record<PelagicSound, Patch>>;
