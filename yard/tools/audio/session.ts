// A session as a player hears it, mixed offline: every call the page made of the shell's player while a session was
// played (`Session`, recorded off the page), given again to the same player (packages/shell/src/audio/player.ts) over an
// offline context, each at its own time. So it is the mix the page makes: the takes as they are levelled and take turns,
// the beds and their fades, the way they give to a blow, the sums of several sounds at once, the limiter and the ceiling.
//
// One loudness for all games (2026-12-23, as asked: "a whole session at -20 LUFS, give or take 1.5, its peak under -1 dB"):
// a game holds its own session to `LOUD` by a test.
//
// How another game that sounds through the shell records its session: write games/<id>/audio/session.json with a `plan` alone
// (`Step`; Delve's and the Beast's show one), build its beds (build.ts), start its dev server, and run from yard/
// `node tools/audio/record.ts --game <id> --url <that server>`. Then take over client/test/loudness.test.tsx of either.
//
// A bed's file is built and not committed (build.ts). `beds` says where it is; without it a stand-in is played, noise as
// loud as every bed is built to be, so that a checkout with no beds reads the same loudness.

import { spawnSync } from "node:child_process";
import { OfflineAudioContext } from "../../packages/client/tools/audio/render-sfx.ts";
import { RATE, kWeight } from "../../packages/client/tools/audio/loudness.ts";
import { skin } from "../../packages/client/src/shared/theme/skin.ts";
import type { GameAudio, GameShape, Settings, SoundAsk } from "../../packages/shell/src/game.ts";
import { AudioPlayer, foldTail, type AudioWorld } from "../../packages/shell/src/audio/player.ts";

/** How loud a whole session is (LUFS, integrated), how far it may be off, and what its true peak stays under (dB). */
export const LOUD = { session: -20, within: 1.5, peak: -1 } as const;

/** What a page asked of its player, in ms after the press that unlocked its sound: the method, and what it was given. */
export const CALLS = ["setBeds", "endBeds", "beginAgain", "setHush", "setMuffled", "giveWay", "skip", "ask"] as const;
export type Call = readonly [ms: number, method: (typeof CALLS)[number], ...given: unknown[]];
export type Session = { readonly ms: number; readonly calls: readonly Call[] };

/**
 * A step of a session's plan, played for `seconds`: it presses the page at a point, clicks the control of a name, or opens a
 * scripted frame with some values of its save set (by path: "run.hp"). Then it acts, `pause` ms apart: the first pattern
 * that fits a legal action's key takes one of those, the first of all at most so many times in a row.
 */
export type Step = {
  readonly name: string;
  readonly seconds: number;
  readonly press?: readonly [x: number, y: number];
  readonly click?: string;
  readonly frame?: string;
  readonly set?: Readonly<Record<string, number>>;
  readonly pause?: number;
  readonly acts?: readonly (readonly [pattern: string, most?: number])[];
};
/** A session as record.ts writes it: its plan, when each step of it began, and the player's settings beside its calls. */
export type Played = Session & { readonly plan: readonly Step[]; readonly marks: readonly (readonly [ms: number, name: string])[]; readonly settings: Settings };

/** Two channels of a session. */
export type Mixed = readonly [Float32Array, Float32Array];

type Player = Record<Call[1], (...given: unknown[]) => void> & { takesOf(id: string): Promise<unknown>; unlock(): void };

const offline = (channels: number, seconds: number, rate: number) => new OfflineAudioContext(channels, Math.max(1, Math.ceil(rate * seconds)), rate) as unknown as globalThis.OfflineAudioContext;

/** The mean square of a wave as an ear weighs it, over 400 ms windows, a new one each 100 ms. */
function windows(channels: Mixed): readonly number[] {
  const weighed = channels.map((x) => kWeight(x)), win = 0.4 * RATE, hop = 0.1 * RATE, out: number[] = [];
  for (let at = 0; at + win <= channels[0].length; at += hop) {
    let sum = 0;
    for (const x of weighed) for (let i = at; i < at + win; i++) sum += x[i]! ** 2;
    out.push(sum / win);
  }
  return out;
}
const lufs = (square: number): number => -0.691 + 10 * Math.log10(square);
const mean = (x: readonly number[]): number => x.reduce((a, b) => a + b, 0) / x.length;

/** The integrated loudness of a mix, as BS.1770 gates it: what is silent, and what is 10 under the rest, is not counted. */
export function integrated(mixed: Mixed): number {
  const loud = windows(mixed).filter((w) => lufs(w) > -70), gate = lufs(mean(loud)) - 10;
  return lufs(mean(loud.filter((w) => lufs(w) > gate)));
}

/** The true peak of a mix, dB: between its samples too, read four times as finely near its highest. */
export function truePeak(mixed: Mixed): number {
  let top = 0;
  for (const x of mixed) for (const v of x) top = Math.max(top, Math.abs(v));
  const near = top * 0.6, REACH = 16;
  for (const x of mixed)
    for (let i = REACH; i < x.length - REACH; i++) {
      if (Math.abs(x[i]!) < near && Math.abs(x[i + 1]!) < near) continue;
      for (const between of [0.25, 0.5, 0.75]) {
        let v = 0;
        for (let k = 1 - REACH; k <= REACH; k++) {
          const t = between - k, wide = t / (REACH + 1);
          v += x[i + k]! * (Math.sin(Math.PI * t) / (Math.PI * t)) * (0.5 + 0.5 * Math.cos(Math.PI * wide));
        }
        top = Math.max(top, Math.abs(v));
      }
    }
  return 20 * Math.log10(top);
}

/** Noise that falls as music does, for `seconds`, as loud as a bed is built. */
function standIn(seconds: number): Mixed {
  let seed = 7;
  const draw = () => {
    const out = new Float32Array(seconds * RATE);
    let low = 0, slow = 0;
    for (let i = 0; i < out.length; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
      const white = seed / 2 ** 31;
      low += 0.05 * (white - low);
      slow += 0.004 * (white - slow);
      out[i] = 0.05 * white + 0.6 * low + 2 * slow;
    }
    return out;
  };
  const drawn = [draw(), draw()] as const, gain = 10 ** ((skin.audio.musicLufs - integrated(drawn)) / 20);
  for (const x of drawn) for (let i = 0; i < x.length; i++) x[i]! *= gain;
  return drawn;
}

/** A file as the page's media element plays it. */
function decoded(path: string): Mixed {
  const r = spawnSync("ffmpeg", ["-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", String(RATE), "-"], { maxBuffer: 2 ** 30 });
  if (r.status !== 0) throw new Error(`ffmpeg ${path}: ${String(r.stderr).slice(-300)}`);
  const both = new Float32Array(r.stdout.buffer.slice(r.stdout.byteOffset, r.stdout.byteOffset + r.stdout.byteLength));
  return [both.filter((_, i) => i % 2 === 0), both.filter((_, i) => i % 2 === 1)];
}

/**
 * A gain that keeps its level until a curve to another (`setTargetAtTime`) begins, as a browser's does. The offline context
 * works such a curve out backwards too, from its beginning to now, where none has run for the 16 time constants before: so
 * the beds were up to 14 dB louder for the 25 ms before a blow they sink under (2026-12-23).
 */
function steady(gain: GainNode, now: () => number): GainNode {
  const level = gain.gain, to = level.setTargetAtTime.bind(level);
  let settled = 0;
  level.setTargetAtTime = (value, at, constant) => {
    if (at > now() && now() >= settled) level.setValueAtTime(level.value, now()).linearRampToValueAtTime(level.value, at);
    settled = Math.max(settled, at + 12 * constant);
    return to(value, at, constant);
  };
  return gain;
}

/** Mixes a session of a game's sound at the settings given. `beds`: a bed file's path on this machine, by its name in the table. */
export async function mix<G extends GameShape>(audio: GameAudio<G>, session: Session, settings: Settings, beds?: (file: string) => string): Promise<Mixed> {
  const ctx = offline(2, session.ms / 1000, RATE), files = new Map<string, AudioBuffer>(), drawing = new Set<Promise<unknown>>();
  const noise = beds === undefined ? standIn(30) : null;
  const bedOf = (file: string): AudioBuffer => {
    const key = noise === null ? file : "", had = files.get(key);
    if (had !== undefined) return had;
    const x = noise ?? decoded(beds!(file)), buffer = ctx.createBuffer(2, x[0].length, RATE);
    x.forEach((c, i) => buffer.getChannelData(i).set(c));
    files.set(key, buffer);
    return buffer;
  };
  /** A media element: it goes on from its first play, as the page's fades leave nothing of it to hear once it is out. */
  const element = (file: string) => {
    const out = ctx.createGain();
    let plays = false;
    return {
      out, src: file, preload: "auto", currentTime: 0, get paused() { return !plays; }, removeAttribute: () => {}, load: () => {}, pause: () => {},
      play: () => {
        if (!plays) {
          const src = ctx.createBufferSource();
          src.buffer = bedOf(file);
          src.loop = true;
          src.connect(out);
          src.start(ctx.currentTime);
        }
        plays = true;
        return Promise.resolve();
      },
    };
  };
  const live = new Proxy(ctx, {
    get: (of, what) => {
      if (what === "state") return "running";
      if (what === "resume" || what === "suspend") return () => Promise.resolve();
      if (what === "createGain") return () => steady(of.createGain(), () => of.currentTime);
      if (what === "createMediaElementSource") return (el: ReturnType<typeof element>) => el.out;
      const v = Reflect.get(of, what, of) as unknown;
      return typeof v === "function" ? (v as (...a: unknown[]) => unknown).bind(of) : v;
    },
  });
  const drawn = <T>(p: Promise<T>): Promise<T> => (drawing.add(p), p);
  const world: AudioWorld = {
    context: () => live as unknown as AudioContext,
    take: async (sound, variant, rate) => {
      const c = offline(1, sound.ms / 1000, rate);
      await sound.draw(c, variant);
      return c.startRendering();
    },
    loop: (bed, rate) => drawn((async () => {
      const c = offline(2, bed.seconds + (bed.tail ?? 0), rate);
      await bed.draw(c);
      return foldTail(await c.startRendering(), bed.seconds, (channels, length, at) => ctx.createBuffer(channels, length, at));
    })()),
    element: (files) => element(files[0]!) as unknown as HTMLMediaElement,
  };
  const heard = new Set(session.calls.flatMap(([, what, a]) => (what === "ask" ? [(a as { readonly sound: string }).sound] : [])));
  const sounds = Object.fromEntries(Object.entries(audio.sounds).filter(([id]) => heard.has(id)));
  const player = new AudioPlayer<G>({ ...audio, sounds } as GameAudio<G>, world, settings) as unknown as Player;
  /** All that is being drawn is there, and what waited for it is done. */
  const still = async () => {
    for (let n = 0; n < 3; n++) {
      await Promise.allSettled([...drawing]);
      await new Promise((r) => setImmediate(r));
    }
  };
  const at = new Map<number, Call[]>();
  for (const call of session.calls) {
    const block = Math.floor((call[0] / 1000) * RATE / 128) * 128;
    at.set(block, [...(at.get(block) ?? []), call]);
  }
  const give = async (calls: readonly Call[]) => {
    for (const [, what, ...given] of calls) player[what](...given);
    await still();
  };
  await give(at.get(0) ?? []);
  player.unlock();
  for (const id of heard) await player.takesOf(id);
  await still();
  const missed: unknown[] = [];
  // Half a block early: the context rounds up, and two calls it rounds to one block end the drawing.
  for (const [block, calls] of at) if (block > 0 && block / RATE < session.ms / 1000 - 0.01) void ctx.suspend((block - 64) / RATE).then(() => give(calls)).then(() => ctx.resume(), (e: unknown) => void missed.push(e));
  // Each stop is written down off this thread, and one asked for as the drawing has begun is refused.
  await new Promise((r) => setTimeout(r, 500));
  const out = await ctx.startRendering();
  if (missed.length > 0) throw new Error(`${missed.length} calls of the session were not given: ${String(missed[0])}`);
  // Copied: what the context hands out lies in its own memory, which the next mix is drawn over.
  return [new Float32Array(out.getChannelData(0)), new Float32Array(out.getChannelData(1))];
}

/** How loud a wave is at its loudest eighth of a second, LUFS: about as long as an ear adds up a short sound, where 400 ms make every blow small. */
export function loudest(channels: readonly Float32Array[]): number {
  const weighed = channels.map((x) => kWeight(x)), win = RATE / 8;
  let run = 0, best = 0;
  for (let i = 0; i < channels[0]!.length; i++) {
    for (const x of weighed) run += x[i]! ** 2 - (i < win ? 0 : x[i - win]! ** 2);
    best = Math.max(best, run);
  }
  return lufs(best / win);
}

/**
 * How loud each moment of a game is (`loudest`), by its name: the sounds asked for in it, as the page's player plays them
 * together, with no bed under them. By this a game keeps its ladder, what an act means deciding how loud it is.
 */
export async function moments<G extends GameShape, M extends string>(audio: GameAudio<G>, asked: Readonly<Record<M, readonly SoundAsk[]>>, settings: Settings): Promise<Readonly<Record<M, number>>> {
  const APART = 2500, names = Object.keys(asked) as M[], cue = { snap: false, replay: -1, seq: -1 };
  const calls = names.flatMap((name, i) => asked[name].map((a): Call => [100 + i * APART, "ask", a, cue, 0, 1, 0]));
  const [left, right] = await mix(audio, { ms: 100 + names.length * APART, calls }, settings);
  const at = (i: number) => Math.round(((100 + i * APART) / 1000) * RATE);
  return Object.fromEntries(names.map((name, i) => [name, loudest([left.subarray(at(i), at(i + 1)), right.subarray(at(i), at(i + 1))])])) as Record<M, number>;
}

/** How loud a wave is at its loudest eighth of a second, LUFS: about as long as an ear adds up a short sound, where 400 ms make every blow small. */
export function loudest(channels: readonly Float32Array[]): number {
  const weighed = channels.map((x) => kWeight(x)), win = RATE / 8;
  let run = 0, best = 0;
  for (let i = 0; i < channels[0]!.length; i++) {
    for (const x of weighed) run += x[i]! ** 2 - (i < win ? 0 : x[i - win]! ** 2);
    best = Math.max(best, run);
  }
  return lufs(best / win);
}

/**
 * How loud each moment of a game is (`loudest`), by its name: the sounds asked for in it, as the page's player plays them
 * together, with no bed under them. By this a game keeps its ladder, what an act means deciding how loud it is.
 */
export async function moments<G extends GameShape, M extends string>(audio: GameAudio<G>, asked: Readonly<Record<M, readonly SoundAsk[]>>, settings: Settings): Promise<Readonly<Record<M, number>>> {
  const APART = 2500, names = Object.keys(asked) as M[], cue = { snap: false, replay: -1, seq: -1 };
  const calls = names.flatMap((name, i) => asked[name].map((a): Call => [100 + i * APART, "ask", a, cue, 0, 1, 0]));
  const [left, right] = await mix(audio, { ms: 100 + names.length * APART, calls }, settings);
  const at = (i: number) => Math.round(((100 + i * APART) / 1000) * RATE);
  return Object.fromEntries(names.map((name, i) => [name, loudest([left.subarray(at(i), at(i + 1)), right.subarray(at(i), at(i + 1))])])) as Record<M, number>;
}
