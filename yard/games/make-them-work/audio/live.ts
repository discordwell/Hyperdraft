// A noise as the page plays it: three loops in step, and one number for how badly it goes. Far off it is dark, small and
// all around; near, it is bright, wide and has all its details. While nothing changes it goes a little further away, so
// that one can think for ten minutes. Won, it stops the way that thing stops, then there is nothing for a moment, and then
// a bird.

import { drawn } from "./drawn.ts";
import type { Layers, Noise } from "./kinds.ts";
import { NOISES, type NoiseName } from "./noises/index.ts";
import { type Stroke, clamp, gain, mix, smooth } from "./tape.ts";

export function laid(ctx: BaseAudioContext, sides: readonly Stroke[], rate: number): AudioBuffer {
  const b = ctx.createBuffer(sides.length, Math.max(1, sides[0]!.length), rate);
  sides.forEach((x, c) => b.copyToChannel(x, c));
  return b;
}

export type Drawn = { readonly layers: Readonly<Record<keyof Layers, AudioBuffer>>; readonly stops: AudioBuffer; readonly happens: readonly (readonly AudioBuffer[])[] };
export async function drawNoise(ctx: BaseAudioContext, id: NoiseName, soon = false): Promise<Drawn> {
  const [far, body, close, stops, ...takes] = (await drawn({ what: "noise", id }, soon)).map((x) => laid(ctx, x.sides, x.rate)), n: Noise = NOISES[id];
  return { layers: { far: far!, body: body!, close: close! }, stops: stops!, happens: (n.happens ?? []).map((h) => takes.splice(0, h.takes)) };
}

/** How each part stands when it goes so badly, 0 to 1. */
export function stands(badly: number): { readonly far: number; readonly body: number; readonly close: number; readonly under: number; readonly all: number } {
  const b = clamp(badly);
  return { far: gain(mix(0, -11, b)), body: gain(mix(-20, 0, smooth(b * 0.9 + 0.1))), close: b < 0.2 ? 0 : gain(mix(-24, 0, smooth((b - 0.2) / 0.8))), under: 700 * (15_000 / 700) ** b, all: gain(mix(-9, 0, b ** 0.8)) };
}

/** After so long with nothing new it begins to go, s; how long it takes, s; how far, dB. */
export const SETTLES = { after: 14, over: 22, by: -5 } as const;
/** How near it is for the first moment, 0 to 1: a little louder than the song that breaks off for it (song.ts), -19 LUFS after -21. Until there were songs, 2 January 2027, it came into birds, and 0.62 (-24) was enough. */
const COMES_IN = 0.8, COMES_S = 2.6;
/** From the end of what stops to the first bird, s. */
export const NOTHING = 0.9;

export class Near {
  private readonly ctx: BaseAudioContext;
  private readonly noise: Noise;
  private readonly drawn: Drawn;
  private readonly out: GainNode; private readonly all: GainNode; private readonly settle: GainNode; private readonly under: BiquadFilterNode; private readonly pan: StereoPannerNode;
  private readonly parts: Readonly<Record<keyof Layers, GainNode>>;
  private readonly loops: AudioBufferSourceNode[] = [];
  /** What brings the noise as it is to the loudness of every other. */
  private readonly level: number;
  /** And the way it stops. */
  private readonly ending: number;
  private badly = 0;
  private over = false;
  private clocks: ReturnType<typeof setTimeout>[] = [];
  private readonly on: boolean;

  /** `clocks`: whether what happens now and then does, by the page's own clock; off for a drawing. */
  constructor(ctx: BaseAudioContext, to: AudioNode, noise: Noise, drawn: Drawn, levels: readonly [far: number, body: number, close: number, stops: number], at: number, badly: number, clocks = true) {
    this.ctx = ctx; this.noise = noise; this.drawn = drawn; this.on = clocks;
    const g = (v = 1): GainNode => { const x = ctx.createGain(); x.gain.value = v; return x; };
    this.level = gain(levels[1]); this.ending = this.level * gain(levels[3]); this.out = g(); this.all = g(); this.settle = g();
    this.under = ctx.createBiquadFilter(); this.under.type = "lowpass"; this.under.Q.value = 0.5;
    this.pan = ctx.createStereoPanner();
    this.parts = { far: g(), body: g(), close: g() };
    this.parts.body.connect(this.under); this.under.connect(this.pan); this.parts.close.connect(this.pan); this.pan.connect(this.all);
    this.parts.far.connect(this.all); this.all.connect(this.settle).connect(this.out).connect(to);
    for (const [i, k] of (["far", "body", "close"] as const).entries()) {
      const s = ctx.createBufferSource(), own = g(0); s.buffer = drawn.layers[k]; s.loop = true;
      own.gain.setValueAtTime(0, at); own.gain.linearRampToValueAtTime(gain(levels[i]!), at + 0.05);
      s.connect(own).connect(this.parts[k]); s.start(at); this.loops.push(s); this.held.push(own);
    }
    this.badly = clamp(badly);
    // As he comes in it is close, so that one knows within two seconds what it is; then it is where it is.
    this.come = clocks ? at + COMES_S : at;
    if (clocks) this.comes(at, 0.001); else this.put(at, 0.001);
    this.strays(at); this.settles(at);
    if (clocks) (noise.happens ?? []).forEach((_, i) => this.next(i, true));
  }
  private readonly held: GainNode[] = [];
  /** Till then it comes in. */
  private readonly come: number;
  private comes(at: number, slow: number): void { this.put(at, slow, Math.max(COMES_IN, this.badly)); this.put(this.come, 0.9); }

  private put(at: number, slow: number, badly = this.badly): void {
    const s = stands(badly), set = (p: AudioParam, v: number): void => { if (slow < 0.01) p.setValueAtTime(v, at); else p.setTargetAtTime(v, at, slow); };
    set(this.parts.far.gain, s.far); set(this.parts.body.gain, s.body); set(this.parts.close.gain, s.close); set(this.under.frequency, s.under); set(this.all.gain, s.all);
  }
  /** Things have changed: it is as near as they are bad, within a second, and one hears it anew. */
  goes(badly: number, at = this.ctx.currentTime): void {
    if (this.over) return;
    this.badly = clamp(badly); this.anew(at); if (at < this.come) this.comes(at, 0.05); else this.put(at, 0.35); this.settles(at);
  }
  private settles(at: number): void {
    const p = this.settle.gain; p.cancelScheduledValues(at); p.setTargetAtTime(1, at, 0.4); p.setTargetAtTime(gain(SETTLES.by), at + SETTLES.after, SETTLES.over / 3);
  }
  /** Whatever was still to come of where it stands does not. */
  private anew(at: number): void { for (const p of [...Object.values(this.parts).map((g) => g.gain), this.under.frequency, this.all.gain]) p.cancelScheduledValues(at); }
  /** From left to right and back, never twice as fast. */
  private strays(at: number): void {
    const s = this.noise.strays; if (s === undefined) return;
    let t = at, side = 1; this.pan.pan.setValueAtTime(0, t);
    for (let i = 0; i < (this.on ? 240 : 4); i++) { const long = s[1] * (this.on ? 0.75 + Math.random() * 0.5 : 1); t += long; this.pan.pan.linearRampToValueAtTime(side * s[0] * (this.on ? 0.55 + Math.random() * 0.45 : 1), t); side = -side; }
  }
  private next(i: number, first = false): void {
    const h = this.noise.happens![i]!, [a, b] = h.every, wait = (first ? Math.random() * b * 0.6 + 2 : a + Math.random() * (b - a)) * mix(2, 1, this.badly);
    this.clocks.push(setTimeout(() => { if (this.over) return; if (this.ctx.state === "running" && this.badly >= (h.from ?? 0)) this.happens(i, this.ctx.currentTime + 0.05); this.next(i); }, wait * 1000));
  }
  private last: number[] = [];
  /** One of the things that happen in it. */
  happens(i: number, at: number): void {
    const h = this.noise.happens![i]!, all = this.drawn.happens[i]!, s = this.ctx.createBufferSource(), g = this.ctx.createGain();
    let take = Math.floor(Math.random() * all.length); if (take === this.last[i]) take = (take + 1) % all.length; this.last[i] = take;
    s.buffer = all[take]!; s.playbackRate.value = 0.97 + Math.random() * 0.06; g.gain.value = this.level * h.loud * (0.75 + Math.random() * 0.25);
    s.connect(g).connect(this.parts.body); s.start(at);
  }
  /** It is won: it stops. When there is nothing more to hear of it, s. */
  stops(at = this.ctx.currentTime): number {
    if (this.over) return at;
    this.over = true; this.clocks.forEach(clearTimeout);
    // One hears it stop: it is never quite so far off that one doesn't.
    const near = Math.max(0.42, this.badly); this.badly = near; this.anew(at); this.put(at, 0.12);
    this.settle.gain.cancelScheduledValues(at); this.settle.gain.setTargetAtTime(1, at, 0.15);
    const from = at + 0.12, s = this.ctx.createBufferSource(), g = this.ctx.createGain();
    for (const p of this.held) { p.gain.setTargetAtTime(0, from, 0.02); }
    for (const l of this.loops) l.stop(from + 0.1);
    s.buffer = this.drawn.stops; g.gain.setValueAtTime(0, from); g.gain.linearRampToValueAtTime(this.ending, from + 0.05); s.connect(g).connect(this.parts.body); s.start(from);
    // The far one stops with it.
    const f = this.ctx.createBufferSource(), fg = this.ctx.createGain(), low = this.ctx.createBiquadFilter(); f.buffer = this.drawn.stops; low.type = "lowpass"; low.frequency.value = 620; fg.gain.value = 0.7 * this.ending; f.connect(low).connect(fg).connect(this.parts.far); f.start(from + 0.03);
    return from + this.drawn.stops.duration;
  }
  /** The page is another: it is over, now. */
  ends(at: number): void { this.over = true; this.clocks.forEach(clearTimeout); for (const l of this.loops) try { l.stop(at); } catch { /* it has */ } }
}
