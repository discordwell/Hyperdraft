/**
 * What a voice or a room is drawn with: seeded noise, filters, envelopes, tones, grains, struck partials; and for a room what
 * goes round without a seam (`air`, `hum`, `strew`). Every chance comes from the seed, so a take is always the same.
 * Copied from the roguelikes' yard (`origin/main:yard/packages/shell/src/audio/synth.ts`), whose sounds the owner has heard; what is
 * for a room is ours. What things are made of is in `stuff.ts`.
 */
type Shape = OscillatorType;
type Kind = BiquadFilterType;

/** mulberry32. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** What take `take` of the sound `name` is seeded with: a sound that gets another name is another sound. */
export function seedOf(name: string, take: number): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < name.length; i++) h = Math.imul(h ^ name.charCodeAt(i), 0x01000193);
  return (h >>> 0) + take * 7919;
}

export class Synth {
  /** 0 to 1, from the seed. */
  readonly rng: () => number;
  /** How long it is without its tail, in seconds, and the tail (0 for a voice). */
  readonly seconds: number;
  readonly tail: number;
  private out: AudioNode;
  private hiss: AudioBuffer | null = null;
  private readonly pieces: (() => void)[] = [];

  constructor(readonly ctx: BaseAudioContext, seed: number, seconds: number, tail = 0) {
    this.rng = seeded(seed);
    this.seconds = seconds;
    this.tail = tail;
    this.out = ctx.destination;
    if (tail) this.lasting(seconds + tail);
  }

  /** `x` moved by up to `part` of itself either way: 0.05 for a pitch that is never quite the same. */
  vary(x: number, part: number): number {
    return x * (1 + (this.rng() * 2 - 1) * part);
  }

  /** A number from a to b. */
  between(a: number, b: number): number {
    return a + this.rng() * (b - a);
  }

  /** A room's noise is as long as its round: a shorter one would be heard to come again, every time at the same distance. */
  private lasting(seconds: number): void {
    const rate = this.ctx.sampleRate, hiss = this.ctx.createBuffer(1, Math.ceil(rate * seconds), rate), data = hiss.getChannelData(0);
    this.hiss = hiss;
    for (let from = 0; from < data.length; from += 4 * rate) this.piece(() => {
      for (let i = from; i < Math.min(data.length, from + 4 * rate); i++) data[i] = this.rng() * 2 - 1;
    });
  }

  /** White noise from `at` for `dur` seconds. */
  noise(at: number, dur: number): AudioBufferSourceNode {
    if (!this.hiss) {
      const rate = this.ctx.sampleRate;
      this.hiss = this.ctx.createBuffer(1, rate, rate);
      const data = this.hiss.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = this.rng() * 2 - 1;
    }
    const source = this.ctx.createBufferSource();
    source.buffer = this.hiss;
    source.loop = true;
    source.start(at, this.rng() * this.hiss.duration * 0.9);
    source.stop(at + dur);
    return source;
  }

  /** A filter; with `glide`, its frequency goes from `freq` to `to` between `at` and `until`. */
  filter(type: Kind, freq: number, q = 0.707, glide?: { to: number; at: number; until: number }): BiquadFilterNode {
    const f = this.ctx.createBiquadFilter();
    f.type = type;
    f.Q.value = q;
    f.frequency.value = freq;
    if (glide) {
      f.frequency.setValueAtTime(freq, glide.at);
      f.frequency.exponentialRampToValueAtTime(glide.to, glide.until);
    }
    return f;
  }

  /** Opens over `attack` from `at`, stays `hold` seconds, then dies away: 60 dB down after `decay` seconds. */
  env(at: number, attack: number, decay: number, peak = 1, hold = 0): GainNode {
    const g = this.ctx.createGain();
    const open = at + Math.max(0.0005, attack);
    g.gain.setValueAtTime(0, 0);
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(peak, open);
    g.gain.setTargetAtTime(0, open + hold, decay / 6.9);
    return g;
  }

  /** Swells in over `attack`, holds, and goes over `release`. */
  swell(at: number, attack: number, hold: number, release: number, peak = 1): GainNode {
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, 0);
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(peak, at + attack);
    g.gain.setValueAtTime(peak, at + attack + hold);
    g.gain.linearRampToValueAtTime(0, at + attack + hold + release);
    return g;
  }

  /** An oscillator from `at` for `dur`; with `to`, its pitch glides there. */
  osc(type: Shape, freq: number, at: number, dur: number, to?: number): OscillatorNode {
    const o = this.ctx.createOscillator();
    o.type = type;
    o.frequency.value = freq; // from the first: Chrome plays its first moment at the pitch it had before `at`, a click
    o.frequency.setValueAtTime(freq, at);
    if (to !== undefined) o.frequency.exponentialRampToValueAtTime(to, at + dur);
    o.start(at);
    o.stop(at + dur + 0.01);
    return o;
  }

  /** Joins nodes one after another and lets the last be heard. */
  chain(...nodes: AudioNode[]): void {
    for (let i = 0; i < nodes.length - 1; i++) nodes[i].connect(nodes[i + 1]);
    nodes[nodes.length - 1].connect(this.out);
  }

  /** Noise through a filter: a swish, a scrape, a thud, a spark. `to`: its band goes there. */
  burst(o: { at: number; dur: number; type: Kind; freq: number; q?: number; to?: number; attack?: number; peak?: number }): void {
    const f = this.filter(o.type, o.freq, o.q, o.to === undefined ? undefined : { to: o.to, at: o.at, until: o.at + o.dur });
    this.chain(this.noise(o.at, o.dur + 0.02), f, this.env(o.at, o.attack ?? 0.002, o.dur, o.peak));
  }

  /** A plucked tone. `to`: its pitch goes there (a drum falls). `hold`: it stays full so long before it dies away. */
  tone(o: { type: Shape; freq: number; at: number; dur: number; to?: number; attack?: number; peak?: number; hold?: number }): void {
    this.chain(this.osc(o.type, o.freq, o.at, o.dur + (o.hold ?? 0), o.to), this.env(o.at, o.attack ?? 0.003, o.dur, o.peak, o.hold));
  }

  /** Partials struck at once: wood, metal, glass, by how they lie and how long they ring. */
  modal(at: number, partials: readonly { f: number; decay: number; amp: number }[]): void {
    for (const p of partials) this.tone({ type: 'sine', freq: p.f, at, dur: p.decay, peak: p.amp, attack: 0.001 });
  }

  /** Short grains of noise over `span`: paper, crackle, gravel, chain. `accel` over 1 crowds them to the end, under 1 to the start. */
  grains(o: {
    at: number; span: number; count: number; dur: readonly [number, number]; freq: readonly [number, number]; q: number;
    db: readonly [number, number]; type?: Kind; accel?: number;
  }): void {
    for (let i = 0; i < o.count; i++) {
      const u = i === 0 ? 0 : (i + this.rng() * 0.8) / o.count; // the first falls on `at`
      this.burst({
        at: o.at + o.span * u ** (o.accel ?? 1), dur: this.between(...o.dur), type: o.type ?? 'bandpass',
        freq: this.between(...o.freq), q: o.q, peak: 10 ** (this.between(...o.db) / 20), attack: 0.0008,
      });
    }
  }

  /** A soft bowed tone with a breath of noise. */
  brushed(freq: number, at: number, dur: number, peak = 1): void {
    this.chain(this.osc('sawtooth', freq, at, dur), this.filter('lowpass', freq * 6, 0.9, { to: freq * 1.5, at, until: at + dur }), this.env(at, 0.018, dur, peak * 0.6));
    this.chain(this.osc('sine', freq, at, dur), this.env(at, 0.012, dur, peak * 0.5));
    this.burst({ at, dur: Math.min(0.12, dur), type: 'bandpass', freq: freq * 8, q: 1.2, attack: 0.01, peak: peak * 0.12 });
  }

  /** What `draw` draws goes through these first: a filter, a gain, a panner. */
  through(nodes: readonly AudioNode[], draw: () => void): void {
    const was = this.out;
    this.chain(...nodes);
    this.out = nodes[0];
    draw();
    this.out = was;
  }

  /** It stands there: -1 left, 1 right. For a room; a voice has one channel, and its cue's `pan` places it. */
  from(pan: number, draw: () => void): void {
    const place = this.ctx.createStereoPanner();
    place.pan.value = pan;
    this.through([place], draw);
  }

  /** It is heard in a hall: `seconds` until the echo is gone, `dark` Hz above which there is little of it, `wet` dB beside the
   * sound itself (-6 a cellar, -14 a room). A voice needs its `ms` for it. */
  hall(seconds: number, dark: number, wet: number, draw: () => void): void {
    const hall = this.ctx.createConvolver();
    hall.normalize = false;
    this.piece(() => void (hall.buffer = this.echo(seconds, dark)));
    const dry = this.ctx.createGain(), send = this.ctx.createGain();
    send.gain.value = 10 ** (wet / 20);
    dry.connect(this.out);
    dry.connect(hall).connect(send).connect(this.out);
    const was = this.out;
    this.out = dry;
    draw();
    this.out = was;
  }

  /** Noise that dies away as an echo does, its highs gone first. */
  private echo(seconds: number, dark: number): AudioBuffer {
    const { sampleRate: rate } = this.ctx;
    const buffer = this.ctx.createBuffer(this.tail ? 2 : 1, Math.ceil(seconds * rate), rate);
    for (let c = 0; c < buffer.numberOfChannels; c++) {
      const data = buffer.getChannelData(c);
      const less = Math.exp(-6.9 / data.length), rise = 0.012 * rate;
      let low = 0, energy = 0, shut = 0, loud = 1;
      for (let i = 0; i < data.length; i++) {
        if (i % 64 === 0) shut = 1 - Math.exp((-2 * Math.PI * dark * (1 - (0.8 * i) / data.length)) / rate);
        low += shut * (this.rng() * 2 - 1 - low);
        loud *= less;
        const x = low * loud * (i < rise ? i / rise : 1);
        data[i] = x;
        energy += x * x;
      }
      const even = 1 / Math.sqrt(energy);
      for (let i = 0; i < data.length; i++) data[i] *= even;
    }
    return buffer;
  }

  // For a room.

  /** A room is set up piece by piece, so that a page on which something moves does not stop for it: `finish` does it. A voice is
   * set up at once. */
  private piece(draw: () => void): void {
    if (!this.tail) return draw();
    const out = this.out;
    this.pieces.push(() => {
      const was = this.out;
      this.out = out;
      draw();
      this.out = was;
    });
  }
  /** Sets up what a room's `draw` has asked for; `rest` between the pieces. */
  async finish(rest: () => Promise<void> | null): Promise<void> {
    for (const piece of this.pieces) { // a piece may bring more
      piece();
      const wait = rest();
      if (wait) await wait;
    }
  }

  /** `count` moments all over the round, never two at once: a drop, a creak, a far hammer. What rings past the end goes on at the beginning, as long as the tail. */
  strew(count: number, draw: (at: number, i: number) => void): void {
    for (let i = 0; i < count; i++) {
      const at = (this.seconds * (i + this.between(0.1, 0.9))) / count;
      this.piece(() => draw(at, i));
    }
  }

  /** Noise that never stops: wind, water, a hall, the hum of a street. `sways`: how it swells, `times` in a round (whole), by
   * `by` of its loudness; `moves`: its band goes up and down by that part of itself as it does. */
  air(o: { type: Kind; freq: number; q?: number; peak?: number; sways?: { times: number; by: number; moves?: number } }): void {
    this.piece(() => {
      const f = this.filter(o.type, o.freq, o.q);
      if (o.sways?.moves) this.sway(f.frequency, o.sways.times, o.freq * o.sways.moves);
      this.chain(this.noise(0, this.seconds + this.tail), f, this.swaying(o.sways), this.across(Math.sqrt, o.peak ?? 1));
    });
  }

  /** A tone that never stops: a pipe, a machine, a far choir. Its pitch is set to the nearest that goes round without a seam. */
  hum(o: { type: Shape; freq: number; peak?: number; lowpass?: number; sways?: { times: number; by: number } }): void {
    const freq = Math.max(1, Math.round(o.freq * this.seconds)) / this.seconds;
    this.piece(() => {
      const tone = this.osc(o.type, freq, 0, this.seconds + this.tail);
      this.chain(tone, ...(o.lowpass ? [this.filter('lowpass', o.lowpass)] : []), this.swaying(o.sways), this.across((x) => x, o.peak ?? 1));
    });
  }

  /** In over the tail and out over it again: as the end is laid over the beginning, the two make one. */
  private across(curve: (x: number) => number, peak: number): GainNode {
    const g = this.ctx.createGain();
    g.gain.value = peak;
    if (!this.tail) return g;
    const rise = Float32Array.from({ length: 65 }, (_, i) => curve(i / 64) * peak);
    g.gain.setValueCurveAtTime(rise, 0, this.tail);
    g.gain.setValueCurveAtTime(rise.slice().reverse(), this.seconds, this.tail);
    return g;
  }

  private swaying(sways?: { times: number; by: number }): GainNode {
    const g = this.ctx.createGain();
    g.gain.value = 1;
    if (sways) this.sway(g.gain, sways.times, sways.by);
    return g;
  }

  /** Moves a value up and down by `by`, `times` in a round, from a moment of its own. */
  private sway(value: AudioParam, times: number, by: number): void {
    const wave = this.ctx.createOscillator();
    const depth = this.ctx.createGain();
    const turn = this.rng() * 2 * Math.PI;
    wave.setPeriodicWave(this.ctx.createPeriodicWave(new Float32Array([0, Math.sin(turn)]), new Float32Array([0, Math.cos(turn)]), { disableNormalization: true }));
    wave.frequency.value = Math.max(1, Math.round(times)) / this.seconds;
    depth.gain.value = by;
    wave.connect(depth).connect(value);
    wave.start(0);
  }
}
