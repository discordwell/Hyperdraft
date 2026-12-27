// What answers a noise: a morning. Air, whoever sings in that town, and later on what a larger city has far away at that
// hour. Nothing in it goes by a clock: a bird sings, waits, is answered or is not. The bird a city is known by comes first.

import { BIRDS, type BirdName } from "./birds.ts";
import { type Ask, drawn } from "./drawn.ts";
import { FAR, type Far, type FarName } from "./faraway.ts";
import { laid } from "./live.ts";
import { Loop, type Sides, gain, wander } from "./tape.ts";

export type Morning = { readonly birds: readonly BirdName[]; /** Far things, each with how often it comes, s. */ readonly far: readonly (readonly [FarName, number])[]; /** How much of a city lies under it, 0 to 1. */ readonly city: number };

export const AIR_RATE = 16_000;
const AIR_S = 24;
/** Leaves, a road a long way off, and in a city more of that. */
export function* air(city: number): Generator<void, Sides> {
  const t = new Loop(`air.${city}`, AIR_S, AIR_RATE), gust = wander(t, 9, AIR_S), leaf = wander(t, 5, AIR_S), slow = wander(t, 12, AIR_S);
  yield* t.air({ name: "road", hz: () => 170 + 60 * city, q: 0.6, amp: (x) => (0.011 + 0.05 * city) * (0.7 + 0.3 * slow(x)), wide: 0.8 });
  yield* t.air({ name: "wind", hz: (x) => 420 + 260 * gust(x), q: 0.7, amp: (x) => (0.008 + 0.01 * city) * (0.3 + 0.7 * gust(x)), wide: 1 });
  yield* t.air({ name: "leaves", hz: (x) => 3300 + 900 * leaf(x), q: 0.6, amp: (x) => 0.0058 * (1 - 0.7 * city) * leaf(x) ** 1.6, wide: 1 });
  return t.sides;
}

export class Dawn {
  private readonly ctx: BaseAudioContext; private readonly out: GainNode; private readonly m: Morning;
  private readonly clocks = new Set<ReturnType<typeof setTimeout>>(); private over = false; private src: AudioBufferSourceNode | null = null;
  private readonly kept = new Map<string, Promise<AudioBuffer>>();
  constructor(ctx: BaseAudioContext, to: AudioNode, m: Morning) { this.ctx = ctx; this.m = m; this.out = ctx.createGain(); this.out.gain.value = gain(LEVEL); this.out.connect(to); }

  private song(ask: Extract<Ask, { readonly take: number }>): Promise<AudioBuffer> { const k = `${ask.id}.${ask.take}`; let b = this.kept.get(k); if (b === undefined) this.kept.set(k, (b = drawn(ask, true).then(([x]) => laid(this.ctx, x!.sides, x!.rate)))); return b; }
  /** One bird, at `at` or as soon as it is drawn; and how long it sings, s. */
  async sings(name: BirdName, at: number, loud = 0, pan?: number, take = Math.floor(Math.random() * BIRDS[name].takes)): Promise<number> {
    const b = await this.song({ what: "bird", id: name, take }), s = this.ctx.createBufferSource(), g = this.ctx.createGain(), p = this.ctx.createStereoPanner();
    s.buffer = b; s.playbackRate.value = 0.98 + Math.random() * 0.04; g.gain.value = 0.2 * gain(BIRDS[name].loud + loud); p.pan.value = pan ?? (Math.random() * 1.7 - 0.85);
    s.connect(g).connect(p).connect(this.out); if (!this.over) s.start(Math.max(at, this.ctx.currentTime)); return b.duration;
  }
  /** The morning comes: the first bird at `at`, alone; the air under it over some seconds; and then the others. `quick`: it is here already. */
  comes(at: number, quick = false): void {
    const first = this.m.birds[0]!;
    if (!quick) void this.sings(first, at, 2, 0.35, 0).then((long) => this.over ? 0 : this.sings(this.m.birds[1] ?? first, at + Math.min(2.4, long * 0.7), -3, -0.6));
    void drawn({ what: "air", city: this.m.city }).then(([x]) => {
      if (this.over) return;
      const s = this.ctx.createBufferSource(), g = this.ctx.createGain(), from = Math.max(this.ctx.currentTime, at - (quick ? 0 : 0.2)); s.buffer = laid(this.ctx, x!.sides, x!.rate); s.loop = true;
      g.gain.setValueAtTime(0, from); g.gain.linearRampToValueAtTime(1, from + (quick ? 0.8 : 6)); s.connect(g).connect(this.out); s.start(from); this.src = s;
    });
    const wait = Math.max(0, at - this.ctx.currentTime);
    this.in(wait + (quick ? 0.4 : 5), () => this.birds());
    for (const [name, every] of this.m.far) this.in(wait + 4 + Math.random() * every * 0.6, () => this.far(name, every));
  }
  private in(s: number, go: () => void): void { const id = setTimeout(() => { this.clocks.delete(id); if (!this.over) go(); }, s * 1000); this.clocks.add(id); }
  private birds(): void {
    if (this.ctx.state === "running") {
      // The first of them sings most; one in three is answered from across the street.
      const n = this.m.birds.length, who = this.m.birds[Math.min(n - 1, Math.floor(Math.random() ** 1.6 * n))]!, pan = Math.random() * 1.7 - 0.85, at = this.ctx.currentTime + 0.05;
      void this.sings(who, at, -2 - Math.random() * 5, pan).then((long) => Math.random() < 0.33 && !this.over ? this.sings(who, at + long * 0.85, -9 - Math.random() * 4, -pan) : 0);
    }
    this.in(1.6 + Math.random() ** 2 * 7, () => this.birds());
  }
  private far(name: FarName, every: number): void {
    const f: Far = FAR[name];
    if (this.ctx.state === "running") void this.song({ what: "far", id: name, take: Math.floor(Math.random() * f.takes) }).then((b) => {
      if (this.over) return;
      const s = this.ctx.createBufferSource(), g = this.ctx.createGain(), p = this.ctx.createStereoPanner(), t = this.ctx.currentTime + 0.05, side = Math.random() < 0.5 ? -1 : 1;
      s.buffer = b; g.gain.value = 0.2 * gain(f.loud); p.pan.setValueAtTime(side * 0.6, t); if (f.passes) p.pan.linearRampToValueAtTime(-side * 0.6, t + b.duration); s.connect(g).connect(p).connect(this.out); s.start(t);
    });
    this.in(every * (0.7 + Math.random() * 0.8), () => this.far(name, every));
  }
  ends(at: number): void { this.over = true; for (const c of this.clocks) clearTimeout(c); try { this.src?.stop(at); } catch { /* it has */ } }
}
/** dB on all of it. */
const LEVEL = -14;
