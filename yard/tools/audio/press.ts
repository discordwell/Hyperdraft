// The sound of a game's own press on a control, drawn as the build runs, for the page that stands before the script
// (packages/shell/src/app/early-sound.ts): what the game's table asks for as a control goes down and as it is pressed, each
// levelled as the page's player levels it (audio/takes.ts, audio/player.ts), and all of them one after another in one file.

import type { AudioSound, GameAudio, GameShape, SoundAsk } from "../../packages/shell/src/game.ts";
import { RATE, dbToGain, levelled } from "../../packages/shell/src/audio/level.ts";
import type { EarlySounds } from "../../packages/shell/src/app/early-sound.ts";
import { EARLY_RATE, sampleOf } from "../../packages/shell/src/app/early-sound.ts";
import { mixOf } from "../../packages/shell/src/audio/pick.ts";
import { OfflineAudioContext } from "../../packages/client/tools/audio/render-sfx.ts";

/** What is quieter than so much of its peak at a sound's end is left out: nobody hears it. */
const GONE = 0.01;
/** Every other sample is kept, for the file comes over the line that the game's script does. How far to either side of one what lies too high for that is weighed out. */
const REACH = 24;
const WEIGHTS = Array.from({ length: 2 * REACH + 1 }, (_, i) => ((n) => (n === 0 ? 0.46 : Math.sin(0.46 * Math.PI * n) / (Math.PI * n)) * (0.42 + 0.5 * Math.cos((Math.PI * n) / REACH) + 0.08 * Math.cos((2 * Math.PI * n) / REACH)))(i - REACH));
const halved = (x: Float32Array): Float32Array => Float32Array.from({ length: Math.ceil(x.length / 2) }, (_, i) => WEIGHTS.reduce((sum, w, k) => sum + w * (x[2 * i + k - REACH] ?? 0), 0));

/** The first take of a sound, as loud as the player's volume at full plays it. */
async function take(s: AudioSound, a: SoundAsk, audio: GameAudio<GameShape>): Promise<Float32Array> {
  const mix = mixOf(audio.mix), drawn = new OfflineAudioContext(1, Math.ceil((RATE * s.ms) / 1000), RATE);
  s.draw(drawn as unknown as BaseAudioContext, 0);
  const x = new Float32Array((await drawn.startRendering()).getChannelData(0));
  levelled(x, mix.busPeak[s.bus] + s.level, mix.momentaryUnderPeak);
  const loud = dbToGain((a.gain ?? 0) + mix.gain[s.bus] + mix.gain.master), rate = a.rate ?? 1, wait = Math.round((RATE * (a.after ?? 0)) / 1000);
  const whole = new Float32Array(wait + Math.floor(x.length / rate));
  for (let i = wait; i < whole.length; i++) whole[i] = loud * (x[Math.round((i - wait) * rate)] ?? 0);
  const heard = halved(whole);
  const peak = heard.reduce((most, v) => Math.max(most, Math.abs(v)), 0);
  return heard.slice(0, heard.findLastIndex((v) => Math.abs(v) > peak * GONE) + 1);
}

/** Every byte by what it says (`sampleOf`), the lowest first. */
const BYTES = Array.from({ length: 256 }, (_, byte) => ({ byte, says: sampleOf(byte) })).sort((a, b) => a.says - b.says);
/** The byte that says the nearest to it. */
function byteOf(v: number): number {
  const over = BYTES.findIndex(({ says }) => says >= v), [low, high] = [BYTES[Math.max(0, over - 1)]!, BYTES.at(over)!];
  return v - low.says < high.says - v ? low.byte : high.byte;
}

/** A byte each behind a WAV's head. */
function wav(x: Float32Array): Uint8Array {
  const file = Buffer.alloc(44 + x.length);
  file.write("RIFF", 0);
  file.writeUInt32LE(36 + x.length, 4);
  file.write("WAVEfmt ", 8);
  file.writeUInt32LE(16, 16);
  for (const [value, at] of [[7, 20], [1, 22], [1, 32], [8, 34]] as const) file.writeUInt16LE(value, at);
  file.writeUInt32LE(EARLY_RATE, 24);
  file.writeUInt32LE(EARLY_RATE, 28);
  file.write("data", 36);
  file.writeUInt32LE(x.length, 40);
  x.forEach((v, i) => file.writeUInt8(byteOf(v), 44 + i));
  return file;
}

/** The file for these controls, by their names, and which of its sounds each is heard by; null where the game has none for any of them. */
export async function pressSounds(audio: GameAudio<GameShape>, controls: readonly string[]): Promise<(Omit<EarlySounds, "src"> & { readonly file: Uint8Array }) | null> {
  const clips = new Map<string, { readonly n: number; readonly x: Float32Array }>();
  const clipOf = async (what: "down" | "press", id: string): Promise<number> => {
    const a = audio.touch?.(what, { kind: "control", id }) ?? null, s = a === null ? undefined : audio.sounds[a.sound];
    if (a === null || s === undefined) return -1;
    const key = JSON.stringify([a.sound, a.rate, a.gain, a.after]);
    if (!clips.has(key)) clips.set(key, { n: clips.size, x: await take(s, a, audio) });
    return clips.get(key)!.n;
  };
  const by: Record<string, readonly [number, number]> = {};
  for (const id of controls) {
    const its = [await clipOf("down", id), await clipOf("press", id)] as const;
    if (its.some((n) => n >= 0)) by[id] = its;
  }
  if (clips.size === 0) return null;
  const all = [...clips.values()].map(({ x }) => x), whole = new Float32Array(all.reduce((n, x) => n + x.length, 0)), at: (readonly [number, number])[] = [];
  let end = 0;
  for (const x of all) {
    whole.set(x, end);
    at.push([end, x.length]);
    end += x.length;
  }
  return { by, clips: at, file: wav(whole) };
}
