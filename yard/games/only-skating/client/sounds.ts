// The game's sounds, each drawn in the page by its own synth (packages/shell/src/game.ts `AudioSound`). So far the golden
// hand's alone: it is the one moment that has to be heard. The rest of the table, and the beds, are the audio stage's.

import type { AudioSound, GameAudio } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import type { Greeting } from "../mechanics/line/hand.ts";
import { handAt } from "../mechanics/line/hand.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import { LINE, LINE_EV } from "../mechanics/types.ts";
import { bedAt } from "./audio.ts";
import type { Shape } from "./shape.tsx";
import { trickFor } from "./skin/plays.ts";
import { FIVE_PARTS } from "./skin/tricks.ts";

/** Even noise, the same on every page. */
function noise(ctx: BaseAudioContext, seconds: number): AudioBufferSourceNode {
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let seed = 20261222;
  for (let i = 0; i < data.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
    data[i] = seed / 2147483648;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  return src;
}

/** A level over time: each point a second and a gain, straight between them. */
function shaped(ctx: BaseAudioContext, to: AudioNode, points: readonly (readonly [number, number])[]): GainNode {
  const g = ctx.createGain();
  g.gain.setValueAtTime(points[0]![1], 0);
  for (const [at, level] of points) g.gain.linearRampToValueAtTime(level, at);
  g.connect(to);
  return g;
}

function filter(ctx: BaseAudioContext, to: AudioNode, type: BiquadFilterType, hz: number, q: number): BiquadFilterNode {
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = hz;
  f.Q.value = q;
  f.connect(to);
  return f;
}

/** A struck piece of gold: its overtones are a bell's, the higher the sooner gone. */
function bell(ctx: BaseAudioContext, to: AudioNode, at: number, hz: number, level: number, seconds: number): void {
  [1, 2.01, 2.76, 5.4, 8.93].forEach((k, i) => {
    const o = ctx.createOscillator(), g = ctx.createGain(), long = seconds / (1 + i * 0.7);
    o.frequency.value = hz * k;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(level / (1 + i * 1.1), at + 0.003);
    g.gain.exponentialRampToValueAtTime(level * 0.0006, at + long);
    o.connect(g).connect(to);
    o.start(at);
    o.stop(at + long);
  });
}

/** Voices on an open vowel: a chord of saws, each a little out with itself, through what a throat lets by. */
function choir(ctx: BaseAudioContext, to: AudioNode, notes: readonly number[], from: number, until: number): void {
  const vowels = ([[700, 7, 1], [1150, 9, 0.62], [2700, 9, 0.3], [3500, 8, 0.16]] as const).map(([hz, q, level]) => {
    const g = ctx.createGain();
    g.gain.value = level;
    g.connect(to);
    return filter(ctx, g, "bandpass", hz, q);
  });
  for (const hz of notes) {
    for (const out of [-7, 2, 8]) {
      const o = ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = hz;
      o.detune.value = out;
      const wave = ctx.createOscillator(), depth = ctx.createGain();
      wave.frequency.value = 5.1 + out * 0.05;
      depth.gain.value = 9;
      wave.connect(depth).connect(o.detune);
      for (const v of vowels) o.connect(v);
      o.start(from);
      wave.start(from);
      o.stop(until);
      wave.stop(until);
    }
  }
}

/** D, A, D, F sharp, A; and as the hands meet, the same chord opened upward. */
const CHORD = [146.8, 220, 293.7, 370, 440] as const;
const OPENED = [587.3, 740, 880, 1174.7] as const;

const MS = 2700;
/** The golden hand, start to end: the sky opening, the two hands, and what rings after. */
function golden(greeting: Greeting): AudioSound {
  const meet = (trickFor(greeting).ms * FIVE_PARTS.MEET) / 1000, part = (trickFor(greeting).ms * FIVE_PARTS.PART) / 1000, end = MS / 1000;
  return {
    bus: "effects",
    variants: 1,
    ms: MS,
    level: 0,
    draw(ctx) {
      const out = ctx.destination;
      // It opens: air rushing in, and voices coming up under it.
      const air = noise(ctx, end), sweep = filter(ctx, shaped(ctx, out, [[0, 0], [meet * 0.7, 0.2], [meet - 0.02, 0.34], [meet, 0], [end, 0]]), "bandpass", 300, 1.1);
      sweep.frequency.setValueAtTime(260, 0);
      sweep.frequency.exponentialRampToValueAtTime(3600, meet);
      air.connect(sweep);
      air.start(0);
      const voices = shaped(ctx, out, [[0, 0], [meet * 0.5, 0.14], [meet - 0.03, 0.3], [meet, 0.12], [meet + 0.1, 0.42], [meet + 0.7, 0.24], [end - 0.05, 0], [end, 0]]);
      choir(ctx, voices, CHORD, 0, end);
      choir(ctx, shaped(ctx, out, [[0, 0], [meet, 0], [meet + 0.06, 0.26], [meet + 0.6, 0.12], [end - 0.2, 0], [end, 0]]), OPENED, meet, end);
      // They meet: skin on metal for the palm, knuckles for the fist, and the weight of the arm under both.
      const slap = greeting === "high_five" ? { hz: 1500, q: 0.6, level: 1.5, long: 0.07 } : { hz: 420, q: 0.8, level: 1.7, long: 0.09 };
      [0, 0.009, 0.021].forEach((late, i) => {
        const at = meet + late, hit = noise(ctx, 0.2);
        hit.connect(filter(ctx, shaped(ctx, out, [[0, 0], [at, 0], [at + 0.002, slap.level / (i + 1)], [at + slap.long, 0.02], [at + 0.19, 0]]), "bandpass", slap.hz * (1 + i * 0.4), slap.q));
        hit.start(at);
      });
      const drop = ctx.createOscillator();
      drop.frequency.setValueAtTime(greeting === "high_five" ? 130 : 105, meet);
      drop.frequency.exponentialRampToValueAtTime(38, meet + 0.32);
      drop.connect(shaped(ctx, out, [[0, 0], [meet, 0], [meet + 0.004, 1.25], [meet + 0.12, 0.7], [meet + 0.45, 0], [end, 0]]));
      drop.start(meet);
      drop.stop(meet + 0.5);
      // The arm rings with it.
      for (const [i, hz] of [587.3, 880, 1480].entries()) bell(ctx, out, meet + i * 0.012, hz, 0.34 / (i + 1), 1.9);
      if (greeting === "fist_bump") {
        // The fist goes off: a soft burst, going up.
        const burst = noise(ctx, 0.6), up = filter(ctx, shaped(ctx, out, [[0, 0], [part, 0], [part + 0.03, 0.55], [part + 0.5, 0], [end, 0]]), "lowpass", 300, 0.7);
        up.frequency.setValueAtTime(300, part);
        up.frequency.exponentialRampToValueAtTime(5200, part + 0.4);
        burst.connect(up);
        burst.start(part);
      }
      // Its coin comes down.
      for (let i = 0; i < 11; i++) bell(ctx, out, meet + 0.3 + i * 0.062 + 0.02 * Math.sin(i * 5), 2350 + 900 * Math.abs(Math.sin(i * 2.4)), 0.1 - i * 0.005, 0.28);
    },
  };
}

export const audio: GameAudio<Shape> = {
  sounds: { high_five: golden("high_five"), fist_bump: golden("fist_bump") },
  beds: {},
  event: (e) => (e.e === "mech" && e.by === LINE && e.ev === LINE_EV.hand ? (handAt(lineTuning(game), e.n)?.greeting ?? null) : null),
  at: bedAt(game),
  bed: () => null,
};
