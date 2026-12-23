// `node games/pelagic/audio/build.ts [--to <folder>] [<bed id> ...]`: plays the beds' scores (scores.ts) onto tape
// (tape.ts), sets each to its loudness (beds.ts) under a peak ceiling, and encodes it as <id>.webm and <id>.m4a in built/,
// which git ignores, or in the folder given. It fetches nothing and needs ffmpeg. The same score gives the same samples,
// and no file it writes holds a date or a name.

import { execFile, spawnSync } from "node:child_process";
import { mkdirSync, renameSync } from "node:fs";
import { join } from "node:path";
import { parseArgs, promisify } from "node:util";
import { parseEbur } from "../../../packages/client/tools/audio/measure.ts";
import { limit } from "../../../packages/client/tools/audio/music.ts";
import type { Bed } from "./beds.ts";
import { BEDS, LAP, TAPE_RATE } from "./beds.ts";
import { score } from "./scores.ts";
import { Tape } from "./tape.ts";

/** No sample over this, dB, which leaves the encoders room to overshoot. */
const CEILING = -2;
/** Beds built at once. Each is one process, busy for some ten seconds. */
const AT_ONCE = 4;

const INPUT = ["-f", "f32le", "-ar", String(TAPE_RATE), "-ac", "2", "-i", "-"];

function ffmpeg(args: readonly string[], x: Float32Array): string {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-y", ...INPUT, ...args], { input: Buffer.from(x.buffer, x.byteOffset, x.byteLength), encoding: "utf8" });
  if (r.status !== 0) throw new Error(`ffmpeg ${args.join(" ")}: ${r.error?.message ?? r.stderr.slice(-300)}`);
  return r.stderr;
}

const measure = (x: Float32Array) => parseEbur(ffmpeg(["-af", "ebur128=peak=true:framelog=quiet", "-f", "null", "-"], x));

/** How long a voice is let ring past its round, s: the room is seven seconds long, and nearly gone by then. */
const RINGS = 6;

/** A round that goes into itself: what was played past `seconds` laid over the start, and then `LAP` of the start again. */
function round(x: Float32Array, seconds: number): Float32Array {
  const n = Math.round(seconds * TAPE_RATE);
  const lap = Math.round(LAP * TAPE_RATE);
  const once = x.slice(0, 2 * n);
  for (let i = 2 * n; i < x.length; i++) once[i % (2 * n)]! += x[i]!;
  return Float32Array.from({ length: 2 * (n + lap) }, (_, k) => {
    const i = k >> 1;
    return once[k % (2 * n)]! * (i < lap ? i / lap : i < n ? 1 : 1 - (i - n) / lap);
  });
}

/** A bed's samples as they are encoded, two channels interleaved at TAPE_RATE. */
export function play(b: Bed): Float32Array {
  const voice = b.over !== undefined;
  const tape = new Tape(b.id, b.seconds + (voice ? RINGS : 0));
  score(b, tape);
  const x = voice ? round(tape.finish({ wet: 0.9, open: 0, close: 0.5 }), b.seconds) : tape.finish({ wet: 0.9, open: 0.25, close: 5 });
  const gain = 10 ** ((b.lufs - measure(x).integrated) / 20);
  for (let i = 0; i < x.length; i++) x[i]! *= gain;
  limit(x, 2, CEILING);
  return x;
}

export function buildBed(b: Bed, to: string): string {
  const x = play(b);
  mkdirSync(to, { recursive: true });
  // Renamed when whole, so a build cut short leaves no half a bed for the client to find.
  const encode = (form: string, codec: readonly string[]) => {
    const file = join(to, `${b.id}.${form}`);
    ffmpeg([...codec, "-map_metadata", "-1", "-fflags", "+bitexact", `${file}.part.${form}`], x);
    renameSync(`${file}.part.${form}`, file);
  };
  encode("webm", ["-c:a", "libopus", "-b:a", "24k", "-vbr", "on"]);
  encode("m4a", ["-c:a", "aac", "-b:a", "40k", "-movflags", "+faststart"]);
  const m = measure(x);
  return `${b.id}: ${b.seconds.toFixed(1)} s, ${m.integrated} LUFS, ${m.truePeak} dBTP`;
}

async function main(argv: string[]): Promise<void> {
  const { values, positionals: only } = parseArgs({ args: argv, options: { to: { type: "string", default: join(import.meta.dirname, "built") } }, allowPositionals: true });
  const unknown = only.filter((a) => !BEDS.some((b) => b.id === a));
  if (unknown.length > 0) throw new Error(`no bed ${unknown.join(", ")}: the beds are ${BEDS.map((b) => b.id).join(", ")}`);
  const left = BEDS.filter((b) => only.length === 0 || only.includes(b.id));
  if (left.length === 1) return console.log(buildBed(left[0]!, values.to));
  const run = promisify(execFile);
  const worker = async () => {
    for (let b = left.shift(); b !== undefined; b = left.shift()) process.stdout.write((await run(process.execPath, [import.meta.filename, "--to", values.to, b.id])).stdout);
  };
  await Promise.all(Array.from({ length: AT_ONCE }, worker));
}

if (import.meta.main) await main(process.argv.slice(2));
