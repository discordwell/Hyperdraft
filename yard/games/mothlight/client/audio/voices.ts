// The foes' voices, one short call for each kind of thing: heard as it comes in, before it moves and, lower, as it goes.
// A foe speaks with the voice VOICE_OF gives the body it wears, or one by how heavy it is, so none is ever mute.

import type { AudioSound } from "../../../../packages/shell/src/game.ts";
import type { Weight } from "../../../../packages/shell/src/game.ts";
import { bodyOf } from "../skin/bodies.ts";
import { bell, bubble, fx, hz, room, thud, warmth } from "./kit.ts";
import type { Synth } from "./kit.ts";

/** Claws and shell: a few dry clicks over a hollow. */
function clicks(s: Synth, at: number, count: number, gap: number, f: number, peak: number): void {
  for (let i = 0; i < count; i++) {
    const t = at + i * s.vary(gap, 0.3);
    s.modal(t, [
      { f: s.vary(f, 0.06), decay: 0.035, amp: 0.7 * peak },
      { f: f * 2.6, decay: 0.018, amp: 0.3 * peak },
    ]);
    s.burst({ at: t, dur: 0.006, type: "bandpass", freq: f * 3, q: 1, attack: 0.0006, peak: 0.4 * peak });
  }
}

/** A throat: a rough tone gliding `from` to `to` through a mouth that opens at `vowel`. */
function throat(s: Synth, at: number, dur: number, from: number, to: number, vowel: number, peak: number, rough = 0): void {
  const o = s.osc("sawtooth", s.vary(from, 0.03), at, dur, to);
  if (rough > 0) {
    const shake = s.ctx.createGain();
    shake.gain.value = from * rough;
    s.osc("sine", s.vary(27, 0.1), at, dur).connect(shake).connect(o.frequency);
  }
  const mouth = s.filter("bandpass", vowel * 0.7, 2.2, { to: vowel, at, until: at + dur * 0.6 });
  s.chain(o, mouth, s.filter("lowpass", vowel * 2.6), s.swell(at, dur * 0.18, dur * 0.3, dur * 0.5, peak));
}

/**
 * A bird's cry on `f`: a whistle that breaks up a fourth and slides back under where it began, two weaker parts over it
 * that open with it, and the breath it is made with.
 */
function cry(s: Synth, at: number, dur: number, f: number, peak: number): void {
  const base = s.vary(f, 0.04);
  const top = base * s.between(1.28, 1.4);
  const mix = s.swell(at, dur * 0.12, dur * 0.3, dur * 0.56, peak);
  for (const [part, amp] of [[1, 0.6], [2, 0.26], [3, 0.1]] as const) {
    const o = s.osc("sine", base * part, at, dur);
    o.frequency.exponentialRampToValueAtTime(top * part, at + dur * 0.24);
    o.frequency.exponentialRampToValueAtTime(base * 0.78 * part, at + dur);
    const g = s.ctx.createGain();
    g.gain.setValueAtTime(part === 1 ? amp : amp * 0.3, at);
    g.gain.linearRampToValueAtTime(amp, at + dur * 0.3);
    g.gain.linearRampToValueAtTime(part === 1 ? amp : amp * 0.2, at + dur);
    o.connect(g).connect(mix);
  }
  const breath = s.noise(at, dur);
  const air = s.ctx.createGain();
  air.gain.value = 0.5;
  breath.connect(s.filter("bandpass", top * 1.6, 1.4)).connect(air).connect(mix);
  s.chain(mix);
}

export const VOICES = {
  "voice.shell": fx("effects", 420, -8, 3, (s) => {
    clicks(s, 0, 4, 0.055, 760, 0.9);
    throat(s, 0.03, 0.32, 118, 92, 460, 0.7, 0.08);
  }),
  "voice.jelly": fx("effects", 560, -9, 3, (s) => {
    const f = s.vary(330, 0.05);
    const o = s.osc("sine", f, 0, 0.5, f * 0.72);
    const wob = s.ctx.createGain();
    wob.gain.value = f * 0.09;
    s.osc("sine", 8.5, 0, 0.5).connect(wob).connect(o.frequency);
    s.chain(o, s.swell(0, 0.06, 0.15, 0.28, 0.8));
    s.tone({ type: "sine", freq: f * 2.02, to: f * 1.5, at: 0.03, dur: 0.35, attack: 0.05, peak: 0.25 });
    for (let i = 0; i < 4; i++) bubble(s, 0.12 + i * s.vary(0.08, 0.2), s.between(500, 950), 0.22);
  }),
  // A gull heard through fog: two cries, each up quickly and long on the way down.
  "voice.bird": fx("effects", 780, -9, 3, (s) =>
    room(s, 0.8, 2200, -10, (d) => {
      cry(d, 0, 0.19, 880, 0.55);
      cry(d, 0.22, 0.36, 930, 0.8);
    }),
  ),
  "voice.deep": fx("effects", 1000, -5, 2, (s) =>
    room(s, 0.9, 800, -9, (d) => {
      throat(d, 0, 0.8, 74, 52, 330, 1, 0.06);
      throat(d, 0.05, 0.75, 111, 80, 480, 0.4, 0.05);
      for (let i = 0; i < 5; i++) bubble(d, 0.3 + i * d.vary(0.09, 0.3), d.between(200, 420), 0.18);
    }),
  ),
  // The Buoy King: his own bell, and the chain it hangs from.
  "voice.king": fx("effects", 1700, -3, 2, (s) =>
    room(s, 1.4, 1500, -8, (d) => {
      throat(d, 0, 0.9, 69, 48, 300, 1, 0.08);
      bell(d, 0.04, hz("D3"), 1.5, 0.5, 2.5);
      for (let i = 0; i < 5; i++) d.burst({ at: 0.1 + i * d.vary(0.07, 0.3), dur: 0.03, type: "bandpass", freq: d.vary(1300, 0.2), q: 2, attack: 0.001, peak: 0.16 });
    }),
  ),
  // The Mother of Bells: a great one struck, and a choir's breath behind it.
  "voice.bells": fx("effects", 2400, -3, 2, (s) =>
    room(s, 2, 1600, -7, (d) => {
      bell(d, 0, hz("D3"), 2.2, 0.7, 2);
      bell(d, 0.02, hz("A3"), 1.6, 0.22, 3);
      for (const [n, vowel] of [["D4", 640], ["F4", 760], ["A4", 820]] as const) throat(d, 0.05, 1.3, hz(n), hz(n) * 0.985, vowel, 0.13);
    }),
  ),
  // The Last Eclipse: no voice, the sound going out of the air and coming back lower.
  "voice.eclipse": fx("effects", 1900, -2, 2, (s) =>
    room(s, 1.6, 800, -6, (d) => {
      d.burst({ at: 0, dur: 0.75, type: "lowpass", freq: 260, to: 1100, q: 0.8, attack: 0.68, peak: 0.6 });
      warmth(d, 0, hz("Eb4"), 0.68, 0.8, 0.3);
      warmth(d, 0, hz("A3"), 0.68, 0.8, 0.3);
      thud(d, 0.76, 72, 0.8, 1);
      warmth(d, 0.76, hz("D2"), 0.02, 1.0, 0.7);
    }),
  ),
} satisfies Record<string, AudioSound>;

export type Voice = keyof typeof VOICES;

/** The voice of each kind of foe, by the body it wears. */
const VOICE_OF: Readonly<Record<string, Voice>> = { crab: "voice.shell", jelly: "voice.jelly", gull: "voice.bird", ray: "voice.deep" };
const KEEPER: Readonly<Record<string, Voice>> = { "1": "voice.king", "2": "voice.bells", "3": "voice.eclipse" };
const BY_WEIGHT: Readonly<Record<Weight, Voice>> = { small: "voice.jelly", medium: "voice.shell", heavy: "voice.deep", boss: "voice.king" };

export function voiceOf(def: string, weight: Weight): Voice {
  const as = bodyOf(def);
  return (as === null ? undefined : weight === "boss" ? KEEPER[as.act] : VOICE_OF[as.body]) ?? BY_WEIGHT[weight];
}
