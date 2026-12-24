// The piano the game's music is played on, drawn in the page: no recording and no file. It is the piano of the fight's own notes
// (../sound.ts `struck`), played by somebody who can: more of each string is drawn, it speaks softer the softer it is struck, its
// dampers fall back, and it stands in a room.

import { type Rng, mulberry32 } from "../../../../packages/shell/src/audio/synth.ts";

const LETTER: Readonly<Record<string, number>> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** A key's number by its name ("A4" is 69). */
export function keyOf(name: string): number {
  const m = /^([A-G])([#b]?)(\d)$/.exec(name);
  if (m === null) throw new Error(`no key ${name}`);
  return 12 * (Number(m[3]) + 1) + LETTER[m[1]!]! + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
}
export const db = (x: number): number => 10 ** (x / 20);
const hertz = (key: number): number => 440 * 2 ** ((key - 69) / 12);

/** How far a key's third string has slipped, cents. */
export type Slipped = (key: number) => number;
const NONE: Slipped = () => 0;
/** Which notes of the scale go first as rungs break, and how far: the ones the tune leans on least, so that it is always still the tune. */
const GOES: readonly (readonly [note: number, cents: number])[][] = [[], [[11, 13], [5, 10]], [[11, 21], [5, 17], [2, 13], [9, 11]]];
export const slippedBy = (level: number): Slipped => {
  const gone = new Map(GOES[level]);
  return (key) => gone.get(key % 12) ?? 0;
};

/** No string is drawn for longer than this, s: over its last second and a half it is let go. */
const LONGEST = 8;
/** How long a string goes on once its damper falls, s. */
const damps = (key: number): number => (key < 48 ? 0.5 : 0.3);

/**
 * One key struck `hard` (0 to 1). Each partial rings on two strings, one that gives its sound to the board at once and one that
 * keeps it, which is why a piano falls quickly and then sings. `slip`: the second has slipped by so many cents, and beats.
 */
function struck(rate: number, key: number, hard: number, slip: number, seconds: number): Float32Array {
  const n = Math.ceil(seconds * rate), x = new Float32Array(n);
  const f0 = hertz(key) * 2 ** (((key - 60) * 0.06) / 1200), stiff = Math.max(0.00008, 10 ** ((key - 60) / 26 - 3.5));
  // Felt: a soft blow has no edge, and it matters more down where there is much to be heard over the note.
  const edge = 380 + 1500 * hard ** 1.4 + f0 * (0.75 + hard);
  const rng = mulberry32(key * 977);
  let all = 0;
  for (let k = 1; k <= 22; k++) {
    const f = k * f0 * Math.sqrt(1 + stiff * k * k);
    if (f > Math.min(7600, rate * 0.44)) break;
    // The hammer strikes at an eighth of the string, where some partials have nothing to give; the board likes some notes more than others.
    const amp = ((0.25 + Math.abs(Math.sin(Math.PI * k * 0.121))) / k ** 0.55 / (1 + (f / edge) ** 2) ** 0.85) * (0.75 + 0.5 * rng());
    all += amp;
    const falls = 0.24 + 0.00036 * f + 8e-8 * f * f + (key > 72 ? (key - 72) * 0.045 : 0);
    for (const [cents, part, fall] of [[-0.45, 0.65, falls * 2.9], [0.5 - slip, 0.35 + slip * 0.004, falls * 0.8]] as const) {
      const w = (2 * Math.PI * f * 2 ** (cents / 1200)) / rate, r = Math.exp(-fall / rate), c = 2 * r * Math.cos(w), rr = r * r;
      let y1 = 0, y2 = (-amp * part * Math.sin(w)) / r;
      for (let i = 0; i < n; i++) {
        const y = c * y1 - rr * y2;
        x[i]! += y1;
        y2 = y1;
        y1 = y;
      }
    }
  }
  // The felt on the wires and the key on its bed, under the note and gone at once.
  let low = 0, lower = 0;
  const noise = all * (0.05 + 0.13 * hard), a = 1 - Math.exp((-2 * Math.PI * Math.min(2600, 500 + f0 * 1.6)) / rate);
  for (let i = 0; i < 0.09 * rate; i++) {
    const t = i / rate;
    low += a * (rng() * 2 - 1 - low);
    lower += 0.02 * (low - lower);
    x[i]! += noise * ((low - lower) * Math.exp(-t / 0.011) + 0.5 * Math.sin(2 * Math.PI * 112 * t) * Math.exp(-t / 0.02));
  }
  const up = (0.0035 - 0.002 * hard) * rate, out = Math.min(1.5, seconds / 4) * rate, g = 1 / all;
  for (let i = 0; i < n; i++) x[i]! *= g * Math.min(1, (n - i) / out) * (i < up ? Math.sin(((Math.PI / 2) * i) / up) ** 2 : 1);
  return x;
}

export type Room = { /** s to silence. */ readonly seconds: number; /** What of it is let through, Hz. */ readonly dark: number; /** dB beside the piano. */ readonly wet: number };
export type Stands = {
  readonly seed: number;
  /** The whole, dB. */
  readonly gain: number;
  readonly room: Room;
  readonly slipped?: Slipped;
  /** What of it is heard at all, Hz: the soft pedal, or a wall. `steep`: how many times over. */
  readonly under?: number;
  readonly steep?: number;
  readonly over?: number;
};

/** A key goes down at `at` and comes up `held` seconds later, when its damper falls. */
export type Stroke = { readonly at: number; readonly key: string; readonly held: number; readonly hard: number };

/** What is drawn on the page's own thread stops after so long, ms, and lets the page have a frame. */
const AT_ONCE = 7;
/** A piano in its room, and somebody at it. What he plays is laid into one long take and heard through the room. */
export class Piano {
  readonly ctx: BaseAudioContext;
  readonly rng: Rng;
  /** Where everything of the piano goes that is not a string. */
  readonly into: GainNode;
  private readonly slipped: Slipped;
  private since = 0;

  constructor(ctx: BaseAudioContext, o: Stands) {
    this.ctx = ctx;
    this.rng = mulberry32(o.seed);
    this.slipped = o.slipped ?? NONE;
    this.into = ctx.createGain();
    this.into.gain.value = db(o.gain);
    let end: AudioNode = this.into;
    const through = (type: BiquadFilterType, f: number, q = 0.6): void => {
      const b = ctx.createBiquadFilter();
      b.type = type;
      b.frequency.value = f;
      b.Q.value = q;
      end = end.connect(b);
    };
    for (let i = 0; o.under !== undefined && i < (o.steep ?? 1); i++) through("lowpass", o.under);
    if (o.over !== undefined) through("highpass", o.over);
    end.connect(ctx.destination);
    const room = ctx.createConvolver(), wet = ctx.createGain();
    room.normalize = false;
    room.buffer = this.echo(o.room);
    wet.gain.value = db(o.room.wet);
    end.connect(room).connect(wet).connect(ctx.destination);
  }

  /** Noise that dies away as a room does, its brightness first; the two sides differ, and the first of it comes a moment late. */
  private echo({ seconds, dark }: Room): AudioBuffer {
    const { ctx, rng } = this, rate = ctx.sampleRate, n = Math.ceil(seconds * rate), late = 0.011 * rate, buf = ctx.createBuffer(2, n, rate), deepens = 1 - Math.exp((-2 * Math.PI * 160) / rate);
    for (const c of [0, 1]) {
      const d = buf.getChannelData(c);
      let low = 0, deep = 0, sum = 0, opens = 0;
      for (let i = 0; i < n; i++) {
        const u = i / n;
        if (i % 64 === 0) opens = 1 - Math.exp((-2 * Math.PI * dark * (1 - 0.75 * u)) / rate);
        low += opens * (rng() * 2 - 1 - low);
        deep += deepens * (low - deep);
        const v = i < late ? 0 : (low - deep) * Math.exp(-6.9 * u) * Math.min(1, (i - late) / (0.006 * rate));
        d[i] = v;
        sum += v * v;
      }
      for (let i = 0; i < n; i++) d[i]! /= Math.sqrt(sum);
    }
    return buf;
  }

  private async rest(): Promise<void> {
    if (performance.now() - this.since < AT_ONCE) return;
    await new Promise((go) => setTimeout(go, 0));
    this.since = performance.now();
  }
  between(a: number, b: number): number {
    return a + this.rng() * (b - a);
  }

  /** Plays them all, and lets the page have a frame between two strings. */
  async play(keys: readonly Stroke[]): Promise<void> {
    for (const _ of this.strings(keys, this.ctx.sampleRate)) await this.rest();
  }
  /** Plays them all at once, for a few keys: a chord, a note. Nothing of a string is over 7600 Hz, so it is drawn no finer than it takes, and holds the page for half as long. */
  strike(keys: readonly Stroke[]): void {
    for (const _ of this.strings(keys, Math.min(this.ctx.sampleRate, 24_000)));
  }
  /** Each string is drawn once for a touch, as long as the longest that is held; it stops before the first and after each. */
  private *strings(keys: readonly Stroke[], rate: number): Generator<void> {
    const { ctx } = this, take = ctx.createBuffer(2, Math.ceil(endOf(keys) * rate), rate), left = take.getChannelData(0), right = take.getChannelData(1);
    const of = (k: Stroke) => {
      const key = keyOf(k.key), felt = Math.min(0.84, Math.max(0.17, Math.round(k.hard * 6) / 6)), slip = this.slipped(key);
      return { ...k, key, felt, slip, id: `${key} ${felt} ${slip}`, lasts: Math.min(LONGEST, k.held + damps(key)) };
    };
    const all = keys.map(of), longest = new Map<string, number>(), strings = new Map<string, Float32Array>();
    for (const k of all) longest.set(k.id, Math.max(k.lasts, longest.get(k.id) ?? 0));
    yield;
    for (const { at, key, held, hard, felt, slip, id, lasts } of all) {
      let string = strings.get(id);
      if (string === undefined) {
        strings.set(id, (string = struck(rate, key, felt, slip, longest.get(id)! + 0.05)));
        yield;
      }
      // A blow half as hard is some 10 dB softer; the high ones are heard sooner than the low. The low ones stand left, as he sits.
      const loud = hard ** 1.65 * (key > 76 ? 0.86 : 1), side = ((Math.max(-0.5, Math.min(0.5, (key - 62) / 48)) + 1) * Math.PI) / 4;
      const l = loud * Math.cos(side), r = loud * Math.sin(side), from = Math.round(at * rate), up = Math.round(held * rate), n = Math.min(string.length, Math.round(lasts * rate)), falls = Math.exp(-6.9 / (damps(key) * rate));
      let g = 1;
      for (let i = 0; i < n; i++) {
        if (i > up) g *= falls;
        const v = g * string[i]!;
        left[from + i]! += l * v;
        right[from + i]! += r * v;
      }
    }
    const src = ctx.createBufferSource();
    src.buffer = take;
    src.connect(this.into);
    src.start(0);
  }
}
/** When the last string is still, s. */
const endOf = (keys: readonly Stroke[]): number => Math.max(...keys.map((k) => k.at + Math.min(LONGEST, k.held + damps(keyOf(k.key))))) + 0.1;
