// The sounds with voices in them, the golden hand's two, the Last Park's crowd and its applause for Her Highness, each drawn in
// the page beside what it belongs to; and the moments that ask for them, for whoever comes for a debt and for Wheels' boards. Every
// other sound is audio/patches.ts's.

import type { AudioSound, EventOf, PageKind, SoundAsk } from "../../../packages/shell/src/game.ts";
import { SCENE_OVER } from "../../../packages/shell/src/page.ts";
import { game } from "../content/index.ts";
import type { Greeting } from "../mechanics/line/hand.ts";
import { handAt } from "../mechanics/line/hand.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import type { SkateSound } from "../audio/patches.ts";
import { SIGNED_GOD } from "../mechanics/debt/bailiff.ts";
import type { Kind } from "../mechanics/types.ts";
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
      const slap = greeting === "golden_five" ? { hz: 1500, q: 0.6, level: 1.5, long: 0.07 } : { hz: 420, q: 0.8, level: 1.7, long: 0.09 };
      [0, 0.009, 0.021].forEach((late, i) => {
        const at = meet + late, hit = noise(ctx, 0.2);
        hit.connect(filter(ctx, shaped(ctx, out, [[0, 0], [at, 0], [at + 0.002, slap.level / (i + 1)], [at + slap.long, 0.02], [at + 0.19, 0]]), "bandpass", slap.hz * (1 + i * 0.4), slap.q));
        hit.start(at);
      });
      const drop = ctx.createOscillator();
      drop.frequency.setValueAtTime(greeting === "golden_five" ? 130 : 105, meet);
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

export const HAND_SOUNDS: Readonly<Record<Greeting, AudioSound>> = { golden_five: golden("golden_five"), fist_bump: golden("fist_bump") };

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
const CROWD_SOUNDS: Readonly<Record<string, AudioSound>> = Object.fromEntries(CROWD_LEVELS.flatMap((n) => [[`crowd.cheer.${n}`, crowdNoise(n, false)], [`crowd.roar.${n}`, crowdNoise(n, true)]]));

/**
 * The same people for Her Highness: a full house that knows how one claps, and nobody whistles. Hands, hundreds of them, each its own
 * size, swelling to `loud` and dying away over `seconds`; `gasps`, one breath drawn by everybody before the first of them; `sobs`, somebody
 * who can't help it.
 */
function applause(seconds: number, loud: number, more: { readonly gasps?: true; readonly sobs?: true } = {}): AudioSound {
  const from = more.gasps === true ? 0.42 : 0.03, end = from + seconds;
  return {
    bus: "effects",
    variants: 1,
    ms: Math.round(end * 1000),
    level: -Math.round((1 - loud) * 12) - 7,
    draw(ctx) {
      const out = ctx.destination;
      if (more.gasps === true) {
        const breath = noise(ctx, 0.5), draws = filter(ctx, shaped(ctx, out, [[0, 0], [0.24, 0.5], [0.3, 0], [0.5, 0]]), "bandpass", 900, 1.4);
        draws.frequency.setValueAtTime(700, 0);
        draws.frequency.linearRampToValueAtTime(1900, 0.28);
        breath.connect(draws);
        breath.start(0);
      }
      const hall = shaped(ctx, out, [[0, 0], [from, 0], [from + 0.16, 2.2], [from + seconds * 0.55, 1.8], [end - 0.03, 0], [end, 0]]);
      // Under the single hands all the others, who are too many to be told apart.
      const rain = noise(ctx, end);
      rain.playbackRate.value = 0.9;
      rain.connect(filter(ctx, shaped(ctx, hall, [[0, 0.16], [end, 0.16]]), "bandpass", 1500, 0.7));
      rain.start(0);
      const hands = Math.round(58 * seconds * (0.6 + 0.4 * loud));
      for (let i = 0; i < hands; i++) {
        const when = from + ((i * 0.6180339) % 1) * (seconds - 0.08), big = Math.abs(Math.sin(i * 12.9898)), hit = noise(ctx, 0.05);
        hit.connect(filter(ctx, shaped(ctx, hall, [[0, 0], [when, 0], [when + 0.0015, 0.22 + 0.34 * big], [when + 0.018 + 0.02 * big, 0.03], [when + 0.046, 0], [end, 0]]), "bandpass", 2300 - 1400 * big, 1.5));
        hit.start(when);
      }
      if (more.sobs === true) {
        for (let i = 0; i < 3; i++) {
          const when = from + 0.35 + i * 0.3, o = ctx.createOscillator(), long = 0.2;
          if (when + long > end) break;
          o.type = "sawtooth";
          o.frequency.setValueAtTime(330 - i * 22, when);
          o.frequency.linearRampToValueAtTime(262 - i * 20, when + long);
          o.connect(filter(ctx, shaped(ctx, hall, [[0, 0], [when, 0], [when + 0.03, 0.11], [when + long - 0.04, 0.05], [when + long, 0], [end, 0]]), "bandpass", 850, 3));
          o.start(when);
          o.stop(when + long);
        }
      }
    },
  };
}
/** As she comes out of Velvet; after each great leap of hers (her-house.tsx asks for it); and as she dies. */
const HER_SOUNDS: Readonly<Record<string, AudioSound>> = { "house.rises": applause(2.2, 0.9, { gasps: true }), "house.applauds": applause(1.9, 0.7), "house.stands": applause(3.6, 1, { sobs: true }) };

/** The crowd's sound for an event of the last fight, louder with each trick of the kind she called; null for any other. Her answer itself gets a shout from half of them, and Her Highness's coming has all of them on their feet. */
export function crowdSound(e: EventOf<Shape>): string | null {
  if (e.e !== "mech" || e.by !== LINE) return null;
  const at = (n: number): number => Math.min(LOUDEST, Math.max(1, n));
  return e.ev === LINE_EV.receiver ? "house.rises" : e.ev === LINE_EV.called ? "crowd.roar.3" : e.ev === LINE_EV.cheered ? `crowd.cheer.${at(e.n)}` : e.ev === LINE_EV.roared ? `crowd.roar.${at(e.n)}` : null;
}

/** How each god's daemon is heard as he comes for what she owes. */
const COMES: Readonly<Record<Kind, SkateSound>> = { spin: "daemon.skinner", grind: "daemon.weeper", flip: "daemon.heel", hands: "daemon.two_for_one" };
/** The sound of somebody come for her; null for any other event. `owed`: her debts, by which it is known whose he is. */
export function debtSound(e: EventOf<Shape>, owed: readonly { readonly id: number; readonly god: Kind }[]): string | null {
  if (e.e !== "mech" || e.by !== DEBT || e.ev !== DEBT_EV.bailiff) return null;
  // One who comes for no debt of hers is the Catch's (Sign Here).
  return COMES[owed.find((d) => d.id === e.n)?.god ?? SIGNED_GOD];
}

/** The sound of a run dropping in on one of her boards from the pages a run is started on, or null: a saved one taken up again, from the title, has dropped in before. */
export function droppedSound(from: PageKind, to: PageKind, o: SkateObs | null): SoundAsk | null {
  return (from === "ending" || from === "newRun") && to === "fight" && o?.run.tuning?.deal !== undefined ? { sound: "boards.dropped" } : null;
}

/** The sound of a win on Hard, once its last picture is gone and Wheels rolls in with her boards; null for any other page's turning. */
export function offeredSound(from: string | null, to: string | null, o: SkateObs | null): SoundAsk | null {
  return to === null && from?.startsWith(SCENE_OVER) === true && o?.screen.view === "over" && o.screen.result === "won" && o.run.difficulty === "hard" ? { sound: "boards.off" } : null;
}

/** All that are drawn here. */
export const OWN_SOUNDS: Readonly<Record<string, AudioSound>> = { ...HAND_SOUNDS, ...CROWD_SOUNDS, ...HER_SOUNDS };
