// The building blocks an effect is drawn with: seeded noise, filters, envelopes, oscillators, grains and modal partials
// over any BaseAudioContext, the page's own or an offline one in Node. Every random choice comes from the seeded `rng`,
// so a patch draws the same samples on every run on one machine. Every game draws with it: the sounds a game shares
// (patches.ts), a game's own, and the first game's (packages/client/tools/audio, which takes it from here).

export type Rng = () => number;

/** mulberry32: a small seeded generator. */
export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A string's FNV-1a hash, so each cue id seeds its own stream. */
export function hashString(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Take `variant` of the sound `id`: what its synth is seeded with, wherever it is drawn. */
export const takeSeed = (id: string, variant: number): number => hashString(id) + variant * 7919;

/** What a patch draws with: the context, the variant's seeded stream, and where its sound goes. */
export class Synth {
  readonly ctx: BaseAudioContext;
  readonly rng: Rng;
  readonly out: AudioNode;
  private noiseBuf: AudioBuffer | null = null;

  constructor(ctx: BaseAudioContext, seed: number) {
    this.ctx = ctx;
    this.rng = mulberry32(seed);
    this.out = ctx.destination;
  }

  /** `x` moved by up to `frac` of itself either way. */
  vary(x: number, frac: number): number {
    return x * (1 + (this.rng() * 2 - 1) * frac);
  }

  /** A number in [a, b). */
  between(a: number, b: number): number {
    return a + this.rng() * (b - a);
  }

  /** One second of seeded white noise, shared by every noise source in the patch. */
  private noise1s(): AudioBuffer {
    if (this.noiseBuf !== null) return this.noiseBuf;
    const rate = this.ctx.sampleRate;
    const buf = this.ctx.createBuffer(1, rate, rate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = this.rng() * 2 - 1;
    this.noiseBuf = buf;
    return buf;
  }

  /** White noise from `at` for `dur` seconds, read from a seeded offset. */
  noise(at: number, dur: number): AudioBufferSourceNode {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise1s();
    src.loop = true;
    src.start(at, this.rng() * 0.9);
    src.stop(at + dur);
    return src;
  }

  /** A filter; with `to`, its frequency glides exponentially from `freq` to `to` over [at, until]. */
  filter(type: BiquadFilterType, freq: number, q = 0.707, glide?: { readonly to: number; readonly at: number; readonly until: number }): BiquadFilterNode {
    const f = this.ctx.createBiquadFilter();
    f.type = type;
    f.Q.value = q;
    f.frequency.value = freq;
    if (glide !== undefined) {
      f.frequency.setValueAtTime(freq, glide.at);
      f.frequency.exponentialRampToValueAtTime(glide.to, glide.until);
    }
    return f;
  }

  /** A gain that opens linearly over `attack` from `at`, then decays exponentially, reaching -60 dB `decay` seconds later. */
  env(at: number, attack: number, decay: number, peak = 1): GainNode {
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, 0);
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(peak, at + Math.max(0.0005, attack));
    g.gain.setTargetAtTime(0, at + Math.max(0.0005, attack), decay / 6.9);
    return g;
  }

  /** A gain that swells in over `attack`, holds, and fades out over `release`. */
  swell(at: number, attack: number, hold: number, release: number, peak = 1): GainNode {
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, 0);
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(peak, at + attack);
    g.gain.setValueAtTime(peak, at + attack + hold);
    g.gain.linearRampToValueAtTime(0, at + attack + hold + release);
    return g;
  }

  /** An oscillator from `at` for `dur`; with `to`, its pitch glides exponentially there. */
  osc(type: OscillatorType, freq: number, at: number, dur: number, to?: number): OscillatorNode {
    const o = this.ctx.createOscillator();
    o.type = type;
    // Its own pitch from the first: Chrome plays an oscillator's first moment at the pitch it held before `at` (440 Hz by
    // default), then jumps, a click at the front of anything not struck at 0.
    o.frequency.value = freq;
    o.frequency.setValueAtTime(freq, at);
    if (to !== undefined) o.frequency.exponentialRampToValueAtTime(to, at + dur);
    o.start(at);
    o.stop(at + dur + 0.01);
    return o;
  }

  /** Connects nodes in a chain ending at the patch's output (or `to`). */
  chain(...nodes: AudioNode[]): void {
    for (let i = 0; i < nodes.length - 1; i++) nodes[i]!.connect(nodes[i + 1]!);
    nodes[nodes.length - 1]!.connect(this.out);
  }

  /** A noise burst through a filter, shaped by an envelope. */
  burst(o: { readonly at: number; readonly dur: number; readonly type: BiquadFilterType; readonly freq: number; readonly q?: number; readonly to?: number; readonly attack?: number; readonly peak?: number }): void {
    const n = this.noise(o.at, o.dur + 0.02);
    const f = this.filter(o.type, o.freq, o.q ?? 0.707, o.to === undefined ? undefined : { to: o.to, at: o.at, until: o.at + o.dur });
    this.chain(n, f, this.env(o.at, o.attack ?? 0.002, o.dur, o.peak ?? 1));
  }

  /** A pitched tone with a plucked envelope. */
  tone(o: { readonly type: OscillatorType; readonly freq: number; readonly at: number; readonly dur: number; readonly to?: number; readonly attack?: number; readonly peak?: number }): void {
    const osc = this.osc(o.type, o.freq, o.at, o.dur, o.to);
    this.chain(osc, this.env(o.at, o.attack ?? 0.003, o.dur, o.peak ?? 1));
  }

  /** Damped sine partials struck at once: wood, metal, a mallet. */
  modal(at: number, partials: readonly { readonly f: number; readonly decay: number; readonly amp: number }[]): void {
    for (const p of partials) this.tone({ type: "sine", freq: p.f, at, dur: p.decay, peak: p.amp, attack: 0.001 });
  }

  /**
   * Short filtered noise grains spread over [at, at + span]: paper, crackle,
   * a typewriter. `accel` > 1 bunches them toward the end, < 1 toward the start.
   */
  grains(o: {
    readonly at: number;
    readonly span: number;
    readonly count: number;
    readonly dur: readonly [number, number];
    readonly freq: readonly [number, number];
    readonly q: number;
    readonly db: readonly [number, number];
    readonly type?: BiquadFilterType;
    readonly accel?: number;
  }): void {
    for (let i = 0; i < o.count; i++) {
      // The first grain lands on `at`, so the sound starts with its cue.
      const u = i === 0 ? 0 : (i + this.rng() * 0.8) / o.count;
      const t = o.at + o.span * u ** (o.accel ?? 1);
      const dur = this.between(o.dur[0], o.dur[1]);
      const peak = 10 ** (this.between(o.db[0], o.db[1]) / 20);
      this.burst({ at: t, dur, type: o.type ?? "bandpass", freq: this.between(o.freq[0], o.freq[1]), q: o.q, peak, attack: 0.0008 });
    }
  }

  /** A sawtooth through a closing low-pass with a soft attack, plus a breath of noise: a brushed tone. */
  brushed(freq: number, at: number, dur: number, peak = 1): void {
    const o = this.osc("sawtooth", freq, at, dur);
    const lp = this.filter("lowpass", freq * 6, 0.9, { to: freq * 1.5, at, until: at + dur });
    this.chain(o, lp, this.env(at, 0.018, dur, peak * 0.6));
    const s = this.osc("sine", freq, at, dur);
    this.chain(s, this.env(at, 0.012, dur, peak * 0.5));
    this.burst({ at, dur: Math.min(0.12, dur), type: "bandpass", freq: freq * 8, q: 1.2, attack: 0.01, peak: peak * 0.12 });
  }

  /** A heel or toe: a low-passed scuff and a short thump. */
  footfall(at: number, weight: number, bright: number): void {
    this.burst({ at, dur: 0.035, type: "lowpass", freq: bright, q: 0.9, attack: 0.001, peak: weight });
    this.tone({ type: "sine", freq: this.vary(105, 0.08), to: 60, at, dur: 0.05, peak: weight * 0.8, attack: 0.001 });
  }
}
