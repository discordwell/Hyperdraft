// The golden hand's own two sounds, the Last Park's crowd, the Bailiffs' two and Wheels' boards' two, drawn in the page by its synth
// (packages/shell/src/game.ts `AudioSound`): what audio.ts lays over the shell's nine.

import type { AudioSound, EventOf, PageKind, SoundAsk } from "../../../packages/shell/src/game.ts";
import { SCENE_OVER } from "../../../packages/shell/src/page.ts";
import { game } from "../content/index.ts";
import type { Greeting } from "../mechanics/line/hand.ts";
import { handAt } from "../mechanics/line/hand.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import { DEBT, DEBT_EV, LINE, LINE_EV } from "../mechanics/types.ts";
import type { Shape, SkateObs } from "./shape.tsx";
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
    level: -4,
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

export const HAND_SOUNDS: Readonly<Record<Greeting, AudioSound>> = { high_five: golden("high_five"), fist_bump: golden("fist_bump") };

/** The sound of a golden hand, by the event that sends it, or null for any other event. */
export function handSound(e: EventOf<Shape>): Greeting | null {
  return e.e === "mech" && e.by === LINE && e.ev === LINE_EV.hand ? (handAt(lineTuning(game), e.n)?.greeting ?? null) : null;
}

/** How loud the crowd gets: from a few of them at the first trick of the kind she called to all of them. */
const LOUDEST = 6;

/**
 * The crowd, `loud` of `LOUDEST`: many throats on an open vowel, hands clapping, and whistles once they are up. As a trick
 * goes in, a shout; as she lands (`roar`), all of it at once and longer.
 */
function crowdNoise(loud: number, roar: boolean): AudioSound {
  const k = loud / LOUDEST, end = roar ? 1.5 + k : 0.55 + 0.45 * k;
  return {
    bus: "effects",
    variants: 1,
    ms: Math.round(end * 1000),
    // A small crowd sits well under a hit; a full one is as loud as anything.
    level: -Math.round((1 - k) * 14) - (roar ? 4 : 9),
    draw(ctx) {
      const out = ctx.destination;
      const rise = roar ? 0.09 : 0.05;
      const voices = shaped(ctx, out, [[0, 0], [rise, 1], [end * 0.45, 0.7], [end - 0.02, 0], [end, 0]]);
      // Throats: noise through the vowel's bands, each swelling at its own pace, so it is people and no waterfall.
      [[520, 5, 0.9], [860, 6, 1], [1250, 7, 0.7], [2500, 5, 0.32]].slice(0, 2 + Math.ceil(k * 2)).forEach(([hz, q, level], i) => {
        const g = ctx.createGain(), sway = ctx.createOscillator(), depth = ctx.createGain(), breath = noise(ctx, end);
        g.gain.value = level!;
        sway.frequency.value = 5.3 + i * 2.1;
        depth.gain.value = level! * 0.4;
        sway.connect(depth).connect(g.gain);
        g.connect(voices);
        breath.playbackRate.value = 1 - i * 0.07;
        breath.connect(filter(ctx, g, "bandpass", hz! * (1 + 0.12 * k), q!));
        breath.start(0);
        sway.start(0);
        sway.stop(end);
      });
      choir(ctx, shaped(ctx, out, [[0, 0], [rise, 0.05 + 0.09 * k], [end * 0.5, 0.05], [end, 0]]), [233, 311, 392], 0, end);
      // Hands, falling where they fall.
      const claps = Math.round((roar ? 26 : 8) * (0.4 + k));
      for (let i = 0; i < claps; i++) {
        const when = rise + ((i * 0.6180339) % 1) * (end - rise - 0.12), hit = noise(ctx, 0.05);
        hit.connect(filter(ctx, shaped(ctx, out, [[0, 0], [when, 0], [when + 0.002, 0.5], [when + 0.04, 0], [end, 0]]), "bandpass", 1100 + 900 * Math.abs(Math.sin(i * 7)), 1.1));
        hit.start(when);
      }
      // Whistles, two fingers in the mouth.
      for (let i = 0; i < Math.floor(k * (roar ? 4 : 2)); i++) {
        const when = rise + 0.07 + i * 0.21, long = 0.3, o = ctx.createOscillator();
        if (when + long > end) break;
        o.frequency.setValueAtTime(1750 + 180 * i, when);
        o.frequency.linearRampToValueAtTime(2900 + 150 * i, when + long * 0.45);
        o.frequency.linearRampToValueAtTime(2100, when + long);
        o.connect(shaped(ctx, out, [[0, 0], [when, 0], [when + 0.02, 0.12], [when + long - 0.03, 0.1], [when + long, 0], [end, 0]]));
        o.start(when);
        o.stop(when + long);
      }
    },
  };
}

const CROWD_LEVELS = Array.from({ length: LOUDEST }, (_, i) => i + 1);
export const CROWD_SOUNDS: Readonly<Record<string, AudioSound>> = Object.fromEntries(CROWD_LEVELS.flatMap((n) => [[`crowd.cheer.${n}`, crowdNoise(n, false)], [`crowd.roar.${n}`, crowdNoise(n, true)]]));

/** The crowd's sound for an event of the last fight, louder with each trick of the kind she called; null for any other. Her answer itself gets a shout from half of them. */
export function crowdSound(e: EventOf<Shape>): string | null {
  if (e.e !== "mech" || e.by !== LINE) return null;
  const at = (n: number): number => Math.min(LOUDEST, Math.max(1, n));
  return e.ev === LINE_EV.called ? "crowd.roar.3" : e.ev === LINE_EV.cheered ? `crowd.cheer.${at(e.n)}` : e.ev === LINE_EV.roared ? `crowd.roar.${at(e.n)}` : null;
}

/** A Bailiff at the door for what she owes: three knocks, each heavier than the one before, on something hollow. */
const KNOCKS: AudioSound = {
  bus: "effects",
  variants: 1,
  ms: 900,
  level: -6,
  draw(ctx) {
    const out = ctx.destination, end = 0.9;
    [0, 0.21, 0.42].forEach((at, i) => {
      const o = ctx.createOscillator(), hit = noise(ctx, 0.1);
      o.frequency.setValueAtTime(128 - i * 8, at);
      o.frequency.exponentialRampToValueAtTime(62, at + 0.16);
      o.connect(shaped(ctx, out, [[0, 0], [at, 0], [at + 0.004, 0.62 + 0.16 * i], [at + 0.22, 0], [end, 0]]));
      o.start(at);
      o.stop(at + 0.24);
      hit.connect(filter(ctx, shaped(ctx, out, [[0, 0], [at, 0], [at + 0.002, 0.42], [at + 0.05, 0], [end, 0]]), "bandpass", 620, 1.2));
      hit.start(at);
    });
  },
};

/** He changes sides: his chain runs out on the stones, and the gods' voices open from under it, a fifth and then the third over it. */
const TURNED: AudioSound = {
  bus: "effects",
  variants: 1,
  ms: 2100,
  level: -4,
  draw(ctx) {
    const out = ctx.destination, end = 2.1, down = 0.62;
    // Links, falling faster and faster, and the last of it in a heap.
    for (let i = 0; i < 15; i++) bell(ctx, out, down * (1 - (1 - i / 15) ** 1.7), 950 + 520 * Math.abs(Math.sin(i * 2.7)), 0.2 + 0.008 * i, 0.14);
    const heap = noise(ctx, 0.4);
    heap.connect(filter(ctx, shaped(ctx, out, [[0, 0], [down, 0], [down + 0.004, 0.9], [down + 0.09, 0.2], [down + 0.34, 0], [end, 0]]), "bandpass", 1500, 0.7));
    heap.start(down);
    const drop = ctx.createOscillator();
    drop.frequency.setValueAtTime(92, down);
    drop.frequency.exponentialRampToValueAtTime(41, down + 0.3);
    drop.connect(shaped(ctx, out, [[0, 0], [down, 0], [down + 0.005, 0.95], [down + 0.4, 0], [end, 0]]));
    drop.start(down);
    drop.stop(down + 0.42);
    choir(ctx, shaped(ctx, out, [[0, 0], [0.3, 0.05], [down, 0.12], [down + 0.12, 0.4], [end - 0.5, 0.22], [end - 0.02, 0], [end, 0]]), [73.4, 110, 146.8], 0, end);
    choir(ctx, shaped(ctx, out, [[0, 0], [down, 0], [down + 0.35, 0.2], [end - 0.4, 0.1], [end - 0.02, 0], [end, 0]]), [293.7, 370], down, end);
  },
};

export const DEBT_SOUNDS: Readonly<Record<string, AudioSound>> = { "bailiff.knocks": KNOCKS, "bailiff.turned": TURNED };

/** The sound of a Bailiff come for her, and of one gone over to her; null for any other event. */
export function debtSound(e: EventOf<Shape>): string | null {
  if (e.e !== "mech" || e.by !== DEBT) return null;
  return e.ev === DEBT_EV.bailiff ? "bailiff.knocks" : e.ev === DEBT_EV.turned ? "bailiff.turned" : null;
}

/** Hard wheels rolling on concrete, as loud as `points` has them: a low rumble, and a tick at each crack in the ground. */
function rolling(ctx: BaseAudioContext, out: AudioNode, points: readonly (readonly [number, number])[], cracks: readonly number[]): void {
  const end = points.at(-1)![0], from = points[0]![0];
  const level = shaped(ctx, out, [[0, 0], ...points]);
  for (const [hz, q, loud] of [[190, 0.8, 1], [840, 1.6, 0.35]] as const) {
    const g = ctx.createGain(), n = noise(ctx, end - from);
    g.gain.value = loud;
    g.connect(level);
    n.connect(filter(ctx, g, "bandpass", hz, q));
    n.start(from);
  }
  for (const at of cracks) for (const late of [0, 0.034]) knock(ctx, level, at + late, 1250, 0.8);
}

/** Seven plies of maple struck once: a short crack and the tock under it. */
function knock(ctx: BaseAudioContext, out: AudioNode, at: number, hz: number, level: number): void {
  const crack = noise(ctx, 0.06), tock = ctx.createOscillator();
  crack.connect(filter(ctx, shaped(ctx, out, [[0, 0], [at, 0], [at + 0.0015, level], [at + 0.045, 0]]), "bandpass", hz, 0.9));
  crack.start(at);
  tock.frequency.setValueAtTime(hz * 0.34, at);
  tock.frequency.exponentialRampToValueAtTime(hz * 0.19, at + 0.08);
  tock.connect(shaped(ctx, out, [[0, 0], [at, 0], [at + 0.002, level * 0.7], [at + 0.09, 0]]));
  tock.start(at);
  tock.stop(at + 0.1);
}

/** When each of the three has landed off the cart, in seconds from the page's coming (end.tsx `COMES`). */
const OFF_AT = [0.66, 0.827, 0.994] as const;

/** Wheels rolls in with her cart, and the three come off it one after the other, each a little higher. */
const OFF_THE_CART: AudioSound = {
  bus: "effects",
  variants: 1,
  ms: 1300,
  level: -12,
  draw(ctx) {
    const out = ctx.destination;
    rolling(ctx, out, [[0, 0.1], [0.12, 0.42], [0.46, 0.2], [0.62, 0]], [0.09, 0.2, 0.36]);
    OFF_AT.forEach((at, i) => {
      knock(ctx, out, at, 1300 + 260 * i, 1);
      // Its wheels, a moment behind the deck.
      knock(ctx, out, at + 0.041, 2500 + 200 * i, 0.38);
      knock(ctx, out, at + 0.068, 2900 + 200 * i, 0.22);
    });
  },
};

/** A board dropped on the ground, back wheels and then front, and rolling. */
const DROPPED: AudioSound = {
  bus: "effects",
  variants: 1,
  ms: 1250,
  level: -9,
  draw(ctx) {
    const out = ctx.destination, thud = ctx.createOscillator();
    knock(ctx, out, 0, 1050, 1);
    knock(ctx, out, 0.062, 1500, 0.85);
    thud.frequency.setValueAtTime(140, 0);
    thud.frequency.exponentialRampToValueAtTime(52, 0.16);
    thud.connect(shaped(ctx, out, [[0, 0], [0.003, 0.8], [0.2, 0], [1.25, 0]]));
    thud.start(0);
    thud.stop(0.22);
    rolling(ctx, out, [[0.09, 0], [0.16, 0.5], [0.5, 0.34], [1.22, 0]], [0.34, 0.6, 0.94]);
  },
};

export const BOARD_SOUNDS: Readonly<Record<string, AudioSound>> = { "boards.off": OFF_THE_CART, "boards.dropped": DROPPED };

/** The sound of a run dropping in on one of her boards from the pages a run is started on, or null: a saved one taken up again, from the title, has dropped in before. */
export function droppedSound(from: PageKind, to: PageKind, o: SkateObs | null): SoundAsk | null {
  return (from === "ending" || from === "newRun") && to === "fight" && o?.run.tuning?.deal !== undefined ? { sound: "boards.dropped" } : null;
}

/** The sound of a win on Hard, once its last picture is gone and Wheels rolls in with her boards; null for any other page's turning. */
export function offeredSound(from: string | null, to: string | null, o: SkateObs | null): SoundAsk | null {
  return to === null && from?.startsWith(SCENE_OVER) === true && o?.screen.view === "over" && o.screen.result === "won" && o.run.difficulty === "hard" ? { sound: "boards.off" } : null;
}

/** All of them. */
export const OWN_SOUNDS: Readonly<Record<string, AudioSound>> = { ...HAND_SOUNDS, ...CROWD_SOUNDS, ...DEBT_SOUNDS, ...BOARD_SOUNDS };
