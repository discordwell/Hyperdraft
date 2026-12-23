// Whole turns of Only Skating as files, with every sound of them written down with its moment (turns.tsx) and how far
// it stands over the music, and a picture of each. From yard/, with ffmpeg and ImageMagick on the machine:
//
//   node games/only-skating/audio/listen-turns.ts --out <dir> [--track <file>] [--stems] [--fast] [--only <word>[,<word>…]]
//
// `--only session`: a fight and the pages after it, a Rest and a boss, and the loudness of the three as one (`--loud`: that alone).
// `--track`: the built track (tools/audio/build.ts), or none. `--stems`: the effects alone, and the music and air alone, as
// files too.

import { spawnSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { RATE } from "../../../packages/client/tools/audio/loudness.ts";
import { OfflineAudioContext } from "../../../packages/client/tools/audio/render-sfx.ts";
import { loadClientWith } from "../../../packages/shell/node/load.ts";
import { heard, over, picture } from "./ears.ts";
import { SOUNDS, take } from "./table.ts";
import type { Turn } from "./turns.tsx";

type Turns = { readonly SESSION: string; turns(client: unknown, ctx: unknown, track: readonly Float32Array[] | null, set: { readonly music: number; readonly effects: number; readonly speed: "normal" | "fast" }, only?: readonly string[]): Promise<readonly Turn[]> };

const flag = (name: string): string | undefined => {
  const i = process.argv.indexOf(name);
  return i < 0 ? undefined : process.argv[i + 1];
};
const out = flag("--out");
if (out === undefined) throw new Error("--out <dir>: where the files go");
const dir = resolve(out);
mkdirSync(dir, { recursive: true });

function ffmpeg(args: readonly string[], input?: Buffer): { readonly out: Buffer; readonly said: string } {
  const r = spawnSync("ffmpeg", ["-nostdin", "-y", ...args], { ...(input === undefined ? {} : { input }), maxBuffer: 1 << 30 });
  if (r.status !== 0) throw new Error(`ffmpeg ${args.join(" ")}: ${r.stderr}`);
  return { out: r.stdout, said: String(r.stderr) };
}

const file = flag("--track");
let track: readonly Float32Array[] | null = null;
if (file !== undefined) {
  const raw = ffmpeg(["-v", "error", "-i", resolve(file), "-f", "f32le", "-ar", String(RATE), "-ac", "2", "pipe:1"]).out, all = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength));
  track = [0, 1].map((c) => Float32Array.from({ length: all.length / 2 }, (_, i) => all[i * 2 + c]!));
}

const { client, other } = await loadClientWith<Turns>(readManifest("only-skating"), join(import.meta.dirname, "turns.tsx"));
const speed = process.argv.includes("--fast") ? "fast" : "normal", only = flag("--only")?.split(",");
const all = (music: number, effects: number): Promise<readonly Turn[]> => other.turns(client, OfflineAudioContext, track, { music, effects, speed }, only);
const mono = (t: Turn): Float32Array => Float32Array.from(t.channels[0]!, (v, i) => (v + t.channels[1]![i]!) / 2);

/** Writes it down as a file and a picture, and says what it measures: both its channels, for one alone reads 3 LU too low. */
function write(name: string, t: Turn): string {
  const wav = join(dir, `${name}.wav`), x = mono(t), both = new Float32Array(x.length * 2);
  t.channels.forEach((c, i) => c.forEach((v, k) => (both[k * 2 + i] = v)));
  ffmpeg(["-v", "error", "-f", "f32le", "-ar", String(RATE), "-ac", "2", "-i", "pipe:0", wav], Buffer.from(both.buffer));
  // Four seconds to a row, for a whole turn is long.
  const rows = Array.from({ length: Math.ceil(x.length / RATE / 4) }, (_, i) => {
    const row = join(dir, `${name}.${i}.ppm`), part = new Float32Array(4 * RATE);
    part.set(x.subarray(i * 4 * RATE, (i + 1) * 4 * RATE));
    writeFileSync(row, picture(part, 0.45, -20, 60));
    return row;
  });
  const laid = spawnSync("montage", [...rows, "-tile", "1x", "-geometry", "+0+3", "-background", "#181820", join(dir, `${name}.png`)], { encoding: "utf8" });
  if (laid.status !== 0) throw new Error(laid.stderr);
  for (const r of rows) rmSync(r);
  const said = ffmpeg(["-i", wav, "-af", "ebur128=peak=true", "-f", "null", "-"]).said, last = said.slice(said.lastIndexOf("Summary"));
  return `${name}  ${(x.length / RATE).toFixed(1)} s  ${/I:\s+(-?[\d.]+)/.exec(last)?.[1]} LUFS  peak ${/Peak:\s+(-?[\d.]+)/.exec(last)?.[1]} dBFS`;
}

// When each sound is at its loudest, s from its start.
const peaks = new Map<string, number>();
for (const id of Object.keys(SOUNDS)) peaks.set(id, heard(await take(id, 0)).at / 1000);

const whole = await all(1, 1);
// How loud a session is, by itself: a fifth of the time the rest takes.
if (process.argv.includes("--loud")) for (const t of whole) console.log(write(t.name, t));
const session = whole.filter((t) => t.name.startsWith(other.SESSION));
if (session.length > 1) console.log(write("session", { name: "session", channels: [0, 1].map((c) => Float32Array.from(session.flatMap((t) => Array.from(t.channels[c]!)))), started: [], pressed: [] }));
if (process.argv.includes("--loud")) process.exit(0);
const [effects, music] = [await all(0, 1), await all(1, 0)];
for (const [i, t] of whole.entries()) {
  const fx = mono(effects[i]!), under = mono(music[i]!);
  console.log(write(t.name, t));
  if (process.argv.includes("--stems")) console.log(`${write(`${t.name}.effects`, effects[i]!)}\n${write(`${t.name}.music`, music[i]!)}`);
  // Each sound, and how far it stands over the music and the air where it stands furthest over them, in a tenth of a second about its loudest.
  const rows = [
    ...t.started.map((s) => {
      const o = over(fx, under, Math.max(s.at, s.at + (peaks.get(s.sound) ?? 0) / s.rate - 0.05), 100);
      return { at: s.at, say: `  ${`${s.sound}${s.rate === 1 ? "" : ` x${s.rate.toFixed(2)}`}${Math.abs(s.gain) < 0.05 ? "" : ` ${s.gain > 0 ? "+" : ""}${s.gain.toFixed(0)} dB`}`.padEnd(28)} ${o.db.toFixed(0).padStart(4)} dB at ${o.hz}` };
    }),
    ...t.pressed.map((p) => ({ at: p.at, say: `PRESS ${p.key}` })),
  ].sort((a, b) => a.at - b.at);
  for (const x of rows) console.log(`${x.at.toFixed(3).padStart(8)}  ${x.say}`);
}
// The game's own timers would keep this open.
process.exit(0);
