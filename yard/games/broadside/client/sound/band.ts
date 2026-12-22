// The band: every instrument of the beds, each note of it worked out once as numbers and then played like a record.
// Because a note is a record, it can begin before the bed does, so whatever still rings at the end of a bed rings on
// at its beginning and the join is not there.

import type { Points, Rng } from "./kit.ts";
import { dice, hz, line, mix, roomOf, seedOf } from "./kit.ts";

/** Half the shell's rate: nothing the band plays goes above 11,000. */
const RATE = 24_000;
const notes = new Map<string, AudioBuffer>();

/** A record of `secs`, cut the first time it is asked for. */
function cut(ctx: BaseAudioContext, id: string, secs: number, fill: (d: Float32Array, rng: Rng) => void): AudioBuffer {
  const had = notes.get(id);
  if (had !== undefined) return had;
  const buf = ctx.createBuffer(1, Math.round(secs * RATE), RATE);
  fill(buf.getChannelData(0), dice(seedOf(id)));
  notes.set(id, buf);
  return buf;
}

/** One pure tone added in, dying to a thousandth in `die` seconds (Infinity: it does not). */
function ring(d: Float32Array, f: number, loud: number, die: number, turn = 0): void {
  if (f > RATE * 0.46) return;
  const r = Math.exp(-6.9 / (RATE * die));
  const w = (2 * Math.PI * f) / RATE;
  const c = 2 * r * Math.cos(w);
  const c2 = r * r;
  let y1 = (loud * Math.sin(turn - w)) / r;
  let y2 = (loud * Math.sin(turn - 2 * w)) / c2;
  for (let i = 0; i < d.length; i++) {
    const y = c * y1 - c2 * y2;
    y2 = y1;
    y1 = y;
    d[i]! += y;
  }
}

/** A puff of noise at the head of a note. */
function puff(d: Float32Array, rng: Rng, loud: number, secs: number, top: number, at = 0): void {
  const a = 1 - Math.exp((-2 * Math.PI * top) / RATE);
  const from = Math.round(at * RATE);
  const n = Math.min(d.length - from, Math.round(secs * 6 * RATE));
  let y = 0;
  for (let i = 0; i < n; i++) {
    y += a * (rng() * 2 - 1 - y);
    d[from + i]! += y * loud * Math.exp(-i / (secs * RATE));
  }
}

function ease(d: Float32Array, up: number, down: number): void {
  const a = Math.round(up * RATE);
  const z = Math.round(down * RATE);
  for (let i = 0; i < a; i++) d[i]! *= i / a;
  for (let i = 0; i < z; i++) d[d.length - 1 - i]! *= (i / z) ** 1.5;
}

/** One turn of a wave with these overtones, none of them above what the record holds. */
function turnOf(f: number, loud: readonly number[]): Float32Array {
  const t = new Float32Array(2049);
  loud.forEach((l, i) => {
    if (f * (i + 1) < RATE * 0.45) for (let k = 0; k <= 2048; k++) t[k]! += l * Math.sin((2 * Math.PI * (i + 1) * k) / 2048);
  });
  return t;
}

type Voice = {
  readonly f: number;
  /** Cents off the note, loudness, and brightness (0 dark, 1 bright), by the second. */
  readonly bend: (t: number) => number;
  readonly loud: (t: number) => number;
  readonly tone: (t: number) => number;
  readonly dark: readonly number[];
  readonly bright: readonly number[];
};
function sing(d: Float32Array, v: Voice): void {
  const dark = turnOf(v.f, v.dark);
  const bright = turnOf(v.f, v.bright);
  const STEP = 64;
  let phase = 0;
  let l0 = v.loud(0);
  let b0 = v.tone(0);
  for (let i = 0; i < d.length; i += STEP) {
    const t = (i + STEP) / RATE;
    const inc = (v.f * 2 ** (v.bend(t) / 1200) * 2048) / RATE;
    const l1 = v.loud(t);
    const b1 = v.tone(t);
    for (let k = 0; k < STEP && i + k < d.length; k++) {
      const x = k / STEP;
      const at = phase | 0;
      const y = phase - at;
      const a = dark[at]! + (dark[at + 1]! - dark[at]!) * y;
      const c = bright[at]! + (bright[at + 1]! - bright[at]!) * y;
      const m = b0 + (b1 - b0) * x;
      d[i + k]! += (a + (c - a) * m) * (l0 + (l1 - l0) * x);
      phase += inc;
      if (phase >= 2048) phase -= 2048;
    }
    l0 = l1;
    b0 = b1;
  }
}
const ramp = (t: number, up: number, secs: number, down: number): number => Math.max(0, Math.min(1, t / up, (secs - t) / down));

// ---------------------------------------------------------------------------
// The instruments.

export const vibe = (ctx: BaseAudioContext, n: number): AudioBuffer =>
  cut(ctx, `vibe${n}`, 4.6, (d, rng) => {
    const f = hz(n);
    const long = mix(5.5, 3, (n - 50) / 40);
    ring(d, f, 0.62, long);
    ring(d, f * 1.0011, 0.3, long * 0.8, 1);
    ring(d, f * 3.98, 0.14, 0.9);
    ring(d, f * 10.1, 0.05, 0.16);
    puff(d, rng, 0.16, 0.004, 1500);
    ease(d, 0.002, 1);
  });

export const celesta = (ctx: BaseAudioContext, n: number): AudioBuffer =>
  cut(ctx, `celesta${n}`, 2.6, (d, rng) => {
    const f = hz(n);
    ring(d, f, 0.6, 2.4);
    ring(d, f * 2.003, 0.13, 1.5, 0.4);
    ring(d, f * 4.02, 0.12, 0.7);
    puff(d, rng, 0.1, 0.003, 3000);
    ease(d, 0.002, 0.5);
  });

export const upright = (ctx: BaseAudioContext, n: number): AudioBuffer =>
  cut(ctx, `upright${n}`, 2.5, (d, rng) => {
    const f = hz(n);
    for (let k = 1; k <= 10; k++) ring(d, f * k * (1 + 0.0004 * k * k), (1.15 * Math.sin(k * 0.62)) / k ** 1.15, 2.6 / k ** 0.75, k === 1 ? 0 : 0.3 * k);
    puff(d, rng, 0.4, 0.012, 420);
    ease(d, 0.011, 0.9);
  });

/** A guitar with the side of the hand on it. */
export const pluck = (ctx: BaseAudioContext, n: number): AudioBuffer =>
  cut(ctx, `pluck${n}`, 0.9, (d, rng) => {
    const f = hz(n);
    for (let k = 1; k <= 9; k++) ring(d, f * k, (0.8 * Math.sin(k * 0.9)) / k ** 1.1, 0.75 / k ** 0.6, 0.5 * k);
    puff(d, rng, 0.2, 0.004, 2600);
    ease(d, 0.002, 0.3);
  });

/** A bass guitar's muted eighth. */
export const pulse = (ctx: BaseAudioContext, n: number): AudioBuffer =>
  cut(ctx, `pulse${n}`, 0.5, (d, rng) => {
    const f = hz(n);
    for (let k = 1; k <= 8; k++) ring(d, f * k, (0.95 * Math.sin(k * 0.8)) / k ** 1.05, 0.75 / k ** 0.5, 0.2 * k);
    puff(d, rng, 0.25, 0.005, 900);
    ease(d, 0.004, 0.18);
  });

/** Held notes, four seconds that go round without a seam: every one of their tones comes back to where it began. */
const ROUND = 4;
export const held = (ctx: BaseAudioContext, n: number, kind: "string" | "brass" | "lamp"): AudioBuffer =>
  cut(ctx, `${kind}${n}`, ROUND, (d, rng) => {
    const f = hz(n);
    const slope = { string: 1.35, brass: 0.95, lamp: 0.7 }[kind];
    const many = { string: 9, brass: 9, lamp: 7 }[kind];
    for (const off of kind === "lamp" ? [0, 1] : [-2, 0, 3])
      for (let k = 1; k <= many; k++) {
        if (kind === "lamp" && k % 2 === 0) continue;
        const whole = Math.round((f * k + (off * f * k) / 700) * ROUND) / ROUND;
        const top = kind === "brass" ? 1 / (1 + (k * f / 620) ** 3) : 1 / (1 + (k * f / 2000) ** 2);
        ring(d, whole, (0.2 / k ** slope) * top, Number.POSITIVE_INFINITY, rng() * 6.28);
      }
  });

/** Gloria's voice: a muted trumpet that has been in films. `from`: the note it slides from. */
export const star = (ctx: BaseAudioContext, n: number, from: number, secs: number): AudioBuffer =>
  cut(ctx, `star${n}.${from}.${secs.toFixed(2)}`, secs + 0.3, (d) => {
    const all = secs + 0.3;
    sing(d, {
      f: hz(n),
      bend: (t) => (from - n) * 100 * Math.exp(-t / 0.045) + 17 * Math.min(1, Math.max(0, (t - 0.32) / 0.5)) * Math.sin(2 * Math.PI * 5.2 * t),
      loud: (t) => 0.42 * ramp(t, 0.085, all, 0.42) * (0.78 + 0.22 * Math.sin(Math.min(1, t / (secs * 0.6)) * 1.57)),
      tone: (t) => 0.2 + 0.5 * Math.sin(Math.min(1, t / (secs * 0.7)) * 1.57) * ramp(t, 0.1, all, 0.6),
      dark: [1, 0.42, 0.2, 0.08, 0.03],
      bright: [0.8, 0.62, 0.66, 0.5, 0.36, 0.3, 0.22, 0.14, 0.09, 0.05],
    });
  });

/** Low brass, short: the boss clears its throat. */
export const growl = (ctx: BaseAudioContext, n: number, secs: number): AudioBuffer =>
  cut(ctx, `growl${n}.${secs.toFixed(2)}`, secs + 0.15, (d) =>
    sing(d, {
      f: hz(n),
      bend: (t) => -70 * Math.exp(-t / 0.03) + 3 * Math.sin(40 * t),
      loud: (t) => 0.5 * ramp(t, 0.03, secs + 0.15, 0.14) * (0.65 + 0.35 * Math.exp(-t / 0.12)),
      tone: (t) => 0.25 + 0.75 * Math.exp(-t / 0.16),
      dark: [1, 0.7, 0.42, 0.24, 0.14, 0.08, 0.04],
      bright: [0.7, 0.8, 0.8, 0.7, 0.62, 0.5, 0.42, 0.34, 0.27, 0.21, 0.16, 0.12, 0.09, 0.06],
    }),
  );

/** Somebody's horn, a long way off: F and A, or whatever is asked. */
export const far = (ctx: BaseAudioContext, chord: readonly number[], secs: number): AudioBuffer =>
  cut(ctx, `far${chord.join(".")}.${secs}`, secs + 0.2, (d) => {
    for (const n of chord)
      sing(d, {
        f: hz(n),
        bend: (t) => -120 * Math.exp(-t / 0.025) - 200 * Math.max(0, t - secs) * 4,
        loud: (t) => 0.3 * ramp(t, 0.03, secs + 0.2, 0.18),
        tone: () => 0.4,
        dark: [1, 0.6, 0.3, 0.12],
        bright: [0.7, 0.8, 0.8, 0.6, 0.4, 0.2],
      });
  });

const drum = {
  kick: (d: Float32Array, rng: Rng) => {
    let p = 0;
    for (let i = 0; i < d.length; i++) {
      const t = i / RATE;
      p += (2 * Math.PI * (46 + 75 * Math.exp(-t / 0.022))) / RATE;
      d[i] = Math.sin(p) * Math.exp(-t / 0.085) * 0.95;
    }
    puff(d, rng, 0.2, 0.003, 2500);
  },
  brush: (d: Float32Array, rng: Rng) => {
    puff(d, rng, 0.75, 0.035, 9000);
    puff(d, rng, 0.35, 0.06, 5000, 0.012);
    ring(d, 196, 0.16, 0.12);
  },
  hat: (d: Float32Array, rng: Rng) => {
    let last = 0;
    for (let i = 0; i < d.length; i++) {
      const w = rng() * 2 - 1;
      d[i] = (w - last) * 0.42 * Math.exp(-i / (0.016 * RATE));
      last = w;
    }
  },
  /** A hull, struck like a drum. */
  hull: (d: Float32Array, rng: Rng) => {
    for (const [f, l, s] of [[58, 1, 1.1], [87.6, 0.5, 0.8], [139, 0.3, 0.45], [233, 0.16, 0.5], [371, 0.09, 0.35], [612, 0.05, 0.25]] as const) ring(d, f, l * 0.62, s);
    puff(d, rng, 0.7, 0.01, 700);
  },
  snare: (d: Float32Array, rng: Rng) => {
    puff(d, rng, 0.85, 0.028, 8000);
    ring(d, 233, 0.26, 0.1);
    ring(d, 349, 0.12, 0.07);
  },
  kettle: (d: Float32Array, rng: Rng) => {
    for (const [r, l, s] of [[1, 1, 1.6], [1.5, 0.55, 1.1], [1.98, 0.32, 0.8], [2.44, 0.2, 0.6]] as const) ring(d, 87.3 * r, l * 0.5, s);
    puff(d, rng, 0.45, 0.012, 600);
  },
  /** Two halves of a turn signal. */
  tick: (d: Float32Array, rng: Rng) => {
    ring(d, 1570, 0.4, 0.05);
    ring(d, 3490, 0.2, 0.03);
    puff(d, rng, 0.6, 0.002, 6000);
  },
  tock: (d: Float32Array, rng: Rng) => {
    ring(d, 1175, 0.45, 0.06);
    ring(d, 2640, 0.2, 0.03);
    puff(d, rng, 0.6, 0.002, 4000);
  },
} as const;
const LONG: Readonly<Record<keyof typeof drum, number>> = { kick: 0.5, brush: 0.4, hat: 0.12, hull: 1.2, snare: 0.25, kettle: 1.7, tick: 0.1, tock: 0.1 };
export const beat = (ctx: BaseAudioContext, kind: keyof typeof drum): AudioBuffer =>
  cut(ctx, kind, LONG[kind], (d, rng) => {
    drum[kind](d, rng);
    ease(d, 0.0008, LONG[kind] * 0.3);
  });

/** Noise that goes round without a seam: `air` is the road or the sea from far off, `foam` a wave near by. */
export const wash = (ctx: BaseAudioContext, kind: "air" | "foam", secs: number): AudioBuffer =>
  cut(ctx, `${kind}${secs.toFixed(3)}`, secs, (d, rng) => {
    const low = 1 - Math.exp((-2 * Math.PI * (kind === "air" ? 130 : 900)) / RATE);
    const mid = 1 - Math.exp((-2 * Math.PI * (kind === "air" ? 700 : 5000)) / RATE);
    const white = Float32Array.from(d, () => rng() * 2 - 1);
    let a = 0;
    let c = 0;
    // Twice round: the second time it begins as it ended.
    for (let pass = 0; pass < 2; pass++)
      for (let i = 0; i < d.length; i++) {
        const w = white[i]!;
        a += low * (w - a);
        c += mid * (w - c);
        d[i] = kind === "air" ? a * 3 + c * 0.55 : a * 0.9 + c * 0.55;
      }
  });

/** Three birds, each with its own idea. */
export const bird = (ctx: BaseAudioContext, kind: 0 | 1 | 2 | 3): AudioBuffer =>
  cut(ctx, `bird${kind}`, 1.6, (d, rng) => {
    const say: (readonly [at: number, secs: number, from: number, to: number, loud: number])[] = [];
    // One whistles thirds, one trills, one drops, one is a pigeon.
    if (kind === 0) for (const [i, n] of [93, 89, 93, 96].entries()) say.push([i * 0.19, 0.14, hz(n) * 1.01, hz(n), 0.7 - i * 0.08]);
    if (kind === 1) for (let i = 0; i < 13; i++) say.push([0.05 + i * 0.065, 0.045, 4700 - i * 60, 5400 - i * 70, 0.25 + 0.25 * Math.sin((i / 12) * 3.14)]);
    if (kind === 2) for (let i = 0; i < 4; i++) say.push([i * 0.26 + rng() * 0.03, 0.17, 4300, 2500, 0.45 - i * 0.07]);
    if (kind === 3) for (const [at, secs] of [[0, 0.2], [0.27, 0.42], [0.82, 0.2]] as const) say.push([at, secs, 392, 349, 0.8]);
    for (const [at, secs, from, to, loud] of say) {
      let p = 0;
      const n = Math.round(secs * RATE);
      const start = Math.round(at * RATE);
      for (let i = 0; i < n && start + i < d.length; i++) {
        const x = i / n;
        p += (2 * Math.PI * (from + (to - from) * x + (kind === 3 ? 5 * Math.sin(x * 70) : 0))) / RATE;
        d[start + i]! += Math.sin(p) * loud * Math.sin(Math.PI * x) ** 1.3;
      }
    }
  });

// ---------------------------------------------------------------------------
// The stand they play from.

/** A place in the room to play from: some distance to the left or right, dry and in the hall. */
export type Seat = { readonly to: AudioNode; readonly loud: Map<number, GainNode> };

/** Where a bed is drawn: into what, and how much of its end is played first, for its beginning to follow on from. */
export type Stage = { readonly ctx: BaseAudioContext; readonly lead: number };

export class Band {
  readonly ctx: BaseAudioContext;
  readonly secs: number;
  readonly rng: Rng;
  readonly out: GainNode;
  readonly hall: AudioNode;
  /** How far a moment of the bed is moved to be drawn: past the lead-in, and into it. */
  private readonly shifts: readonly number[];
  private readonly until: number;
  private readonly score: { readonly at: number; readonly play: () => void }[] = [];

  /** `loud`: the whole bed's gain. `hall`: how much of the room is heard, and which. */
  constructor(on: Stage, seed: number, secs: number, loud: number, hall: { readonly kind: "hall" | "street" | "tiles"; readonly wet: number }) {
    const { ctx, lead } = on;
    this.ctx = ctx;
    this.secs = secs;
    this.shifts = [lead - secs, lead];
    this.until = secs + lead;
    this.rng = dice(seed);
    this.out = ctx.createGain();
    this.out.gain.value = loud;
    this.out.connect(ctx.destination);
    const room = ctx.createConvolver();
    room.buffer = roomOf(ctx, hall.kind, 2);
    const wet = ctx.createGain();
    wet.gain.value = hall.wet;
    // With no lead-in the room's own tail is cut at the end, so the room breathes out before it.
    if (lead === 0) line(wet.gain, [[0, 0], [0.7, hall.wet], [secs - 1.6, hall.wet], [secs, 0]]);
    room.connect(wet).connect(this.out);
    this.hall = room;
  }

  between(a: number, b: number): number {
    return a + this.rng() * (b - a);
  }
  pick<T>(list: readonly T[]): T {
    return list[Math.floor(this.rng() * list.length)]!;
  }
  chance(p: number): boolean {
    return this.rng() < p;
  }

  gain(v: number, ...to: readonly AudioNode[]): GainNode {
    const g = this.ctx.createGain();
    g.gain.value = v;
    for (const t of to) g.connect(t);
    return g;
  }
  filter(type: BiquadFilterType, f: number, q: number, to: AudioNode, db = 0): BiquadFilterNode {
    const n = this.ctx.createBiquadFilter();
    n.type = type;
    n.frequency.value = f;
    n.Q.value = q;
    n.gain.value = db;
    n.connect(to);
    return n;
  }

  /** `dry` straight out at `pan`, `wet` by way of the hall. */
  seat(pan: number, dry: number, wet: number, through?: (to: AudioNode) => AudioNode): Seat {
    const p = this.ctx.createStereoPanner();
    p.pan.value = pan;
    p.connect(this.gain(dry, this.out));
    p.connect(this.gain(wet, this.hall));
    return { to: through === undefined ? p : through(p), loud: new Map() };
  }

  /** A seat that goes by, from place to place. */
  passing(places: Points, dry: number, wet: number): Seat {
    const p = this.ctx.createStereoPanner();
    p.connect(this.gain(dry, this.out));
    p.connect(this.gain(wet, this.hall));
    for (const by of this.shifts) if (places.at(-1)![0] + by > 0) line(p.pan, places.map(([t, v]) => [t + by, v] as const));
    return { to: p, loud: new Map() };
  }

  /** A slow swell on a seat, that comes round whole: `times` in the length of the bed. */
  sway(seat: Seat, times: number, depth: number): Seat {
    const g = this.gain(1, seat.to);
    const o = this.ctx.createOscillator();
    o.frequency.value = times / this.secs;
    const much = this.gain(depth);
    o.connect(much);
    much.connect(g.gain);
    o.start(0);
    return { to: g, loud: new Map() };
  }

  /** A note at a time; what of it lies past the end is heard at the beginning. */
  note(buf: AudioBuffer, at: number, loud: number, seat: Seat, rate = 1): void {
    const t = ((at % this.secs) + this.secs) % this.secs;
    const step = Math.max(1, Math.round(loud * 24));
    let g = seat.loud.get(step);
    if (g === undefined) {
      g = this.gain(step / 24, seat.to);
      seat.loud.set(step, g);
    }
    const to = g;
    for (const by of this.shifts) {
      const when = t + by;
      if (when + buf.duration / rate <= 0 || when >= this.until) continue;
      this.score.push({
        at: Math.max(0, when),
        play: () => {
          const s = this.ctx.createBufferSource();
          s.buffer = buf;
          s.playbackRate.value = rate;
          s.connect(to);
          s.start(Math.max(0, when), Math.max(0, -when) * rate);
        },
      });
    }
  }

  /** A round record held under a line of loudness, from a random place in it. The line may cross the join. */
  hold(buf: AudioBuffer, points: Points, seat: { readonly to: AudioNode }, rate = 1, colour?: { readonly type: BiquadFilterType; readonly q: number; readonly points: Points }): void {
    const skip = this.rng() * buf.duration;
    const from = points[0]![0];
    const until = points.at(-1)![0];
    // A line that crosses the join is heard on both sides of it, whichever side it was written on.
    for (const by of [this.shifts[0]! - this.secs, ...this.shifts, this.shifts[1]! + this.secs]) {
      const start = from + by;
      if (until + by <= 0 || start >= this.until) continue;
      this.score.push({
        at: Math.max(0, start),
        play: () => {
          const moved = (p: Points): Points => p.map(([t, v]) => [t + by, v] as const);
          const g = this.gain(0, seat.to);
          line(g.gain, moved(points));
          let to: AudioNode = g;
          if (colour !== undefined) {
            const f = this.filter(colour.type, colour.points[0]![1], colour.q, g);
            line(f.frequency, moved(colour.points));
            to = f;
          }
          const s = this.ctx.createBufferSource();
          s.buffer = buf;
          s.loop = true;
          s.playbackRate.value = rate;
          s.connect(to);
          // Where the record has got to by now, so that the two halves of a held note are one note.
          s.start(Math.max(0, start), (skip + Math.max(0, -start) * rate) % buf.duration);
          s.stop(until + by + 0.05);
        },
      });
    }
  }

  /**
   * Lays the score out. A context that can be stopped on the way is stopped every few seconds and given only the notes
   * that come next: a thousand notes waiting for their turn from the start take ten times as long to draw.
   */
  go(): void {
    const every = 8;
    const ctx = this.ctx;
    const pages = new Map<number, (() => void)[]>();
    for (const n of this.score) {
      const page = Math.max(0, Math.floor((n.at - 0.05) / every));
      const had = pages.get(page);
      if (had === undefined) pages.set(page, [n.play]);
      else had.push(n.play);
    }
    for (const [page, plays] of pages) {
      const play = () => {
        for (const p of plays) p();
      };
      if (page === 0 || !stops(ctx)) play();
      else
        void ctx.suspend(page * every).then(() => {
          play();
          void ctx.resume();
        });
    }
  }
}

/** Whether a context can be held while something is made ready (Firefox's cannot). */
export const stops = (ctx: BaseAudioContext): ctx is OfflineAudioContext => ctx instanceof OfflineAudioContext && typeof ctx.suspend === "function";

/** The rate a bed is worked out at. */
export const BED_RATE = RATE;
