// `node games/last-train/audio/build.ts [--offline] [<bed id> ...]` (from yard/, with ffmpeg): makes Last Train's music in
// audio/built/, which git ignores. The track is the shared build's (tools/audio/build.ts): downloaded once, checked
// against its pinned sha256. The rest is made here: the scores (score.ts) played onto tape, the won page's piece cut
// from the built track and slowed, and the track's first bars by themselves for a slow line. The same code gives the same samples, and no file holds a date or a name.
//
// A small file is the point: the line of a phone brings some 70 KB a second and nothing is to wait for music, so none of
// them is over 400 KB (`MOST`), and a build that makes one larger fails.

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, renameSync, statSync } from "node:fs";
import { join } from "node:path";
import { parseEbur } from "../../../packages/client/tools/audio/ebur.ts";
import { limit } from "../../../packages/client/tools/audio/limit.ts";
import type { PinnedBed } from "../../../tools/audio/build.ts";
import { buildBed } from "../../../tools/audio/build.ts";
import { OPENS, PRE, SCORES, SCORE_RATE, WON, secondsOf } from "./score-list.ts";
import { RINGS, played } from "./score.ts";
import { BUILT, track } from "./table.ts";
import { Tape } from "./tape.ts";
import { TRACK } from "./track.ts";

const MOST = 400_000;
/** No sample over this, dB, which leaves the encoders room to overshoot. */
const CEILING = -3;

function ffmpeg(args: readonly string[], input?: Float32Array): { readonly out: Buffer; readonly said: string } {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-y", ...args], { ...(input === undefined ? {} : { input: Buffer.from(input.buffer, input.byteOffset, input.byteLength) }), maxBuffer: 1 << 30 });
  if (r.status !== 0) throw new Error(`ffmpeg ${args.join(" ")}: ${r.error?.message ?? r.stderr.toString().slice(-300)}`);
  return { out: r.stdout, said: r.stderr.toString() };
}

const RAW = ["-f", "f32le", "-ar", String(SCORE_RATE), "-ac", "2", "-i", "-"];
const loudness = (x: Float32Array): number => parseEbur(ffmpeg([...RAW, "-af", "ebur128=peak=true:framelog=quiet", "-f", "null", "-"], x).said).integrated;

/** One file of a piece in each format: `args` of ffmpeg's that read it and shape it, `kbit` thousands of bits a second. The files' sizes. */
function encode(file: string, args: readonly string[], kbit: Readonly<Record<"webm" | "m4a", number>>, input?: Float32Array): string {
  mkdirSync(BUILT, { recursive: true });
  const sizes = ([["webm", ["-c:a", "libopus", "-vbr", "constrained"]], ["m4a", ["-c:a", "aac", "-movflags", "+faststart"]]] as const).map(([form, codec]) => {
    const to = join(BUILT, `${file}.${form}`);
    ffmpeg([...args, ...codec, "-b:a", `${kbit[form]}k`, "-map_metadata", "-1", "-fflags", "+bitexact", `${to}.part.${form}`], input);
    const { size } = statSync(`${to}.part.${form}`);
    if (size > MOST) throw new Error(`${file}.${form} is ${size} bytes, over ${MOST}`);
    // Renamed when whole, so a build cut short leaves no half a piece for the page to find.
    renameSync(`${to}.part.${form}`, to);
    return `${Math.round(size / 1000)} KB ${form}`;
  });
  return sizes.join(", ");
}

/** A tape's loop of `seconds`, what rings past its end over its start, at its loudness, and encoded with `PRE` of itself on either side. */
function write(t: Tape, seconds: number, lufs: number, file: string): string {
  const n = Math.round(seconds * SCORE_RATE);
  const loop = new Float32Array(n * 2);
  for (let i = 0; i < t.l.length; i++) {
    loop[(i % n) * 2]! += t.l[i]!;
    loop[(i % n) * 2 + 1]! += t.r[i]!;
  }
  const gain = 10 ** ((lufs - loudness(loop)) / 20);
  const pre = Math.round(PRE * SCORE_RATE);
  const x = new Float32Array((n + 2 * pre) * 2);
  for (let i = 0; i < x.length / 2; i++) for (const c of [0, 1]) x[i * 2 + c] = loop[((i - pre + n) % n) * 2 + c]! * gain;
  limit(x, 2, CEILING);
  // As many bits as the length leaves room for, up to what the music can use.
  const kbit = Math.min(44, Math.floor((MOST * 0.93 * 8) / 1000 / (seconds + 2 * PRE)));
  const sizes = encode(file, RAW, { webm: kbit, m4a: kbit }, x);
  return `${file}: ${seconds.toFixed(2)} s, ${loudness(x).toFixed(1)} LUFS, ${sizes}`;
}

/** The won page's: so many bars of the built track at less than its speed, a little darker, in the empty saloon. */
function won(): string {
  const { out } = ffmpeg(["-v", "error", "-ss", String(WON.from), "-t", String(WON.long + RINGS), "-i", join(BUILT, `${TRACK}.webm`), "-af", "lowpass=f=5200", "-f", "f32le", "-ar", String(SCORE_RATE), "-ac", "2", "pipe:1"]);
  const x = new Float32Array(out.buffer.slice(out.byteOffset, out.byteOffset + out.byteLength));
  const t = new Tape("won", WON.seconds + RINGS, SCORE_RATE);
  // What is laid over the loop's start goes out as the start comes in: the two are the same bars played twice.
  const cross = 0.8 * SCORE_RATE;
  const end = WON.long * SCORE_RATE;
  for (const c of [0, 1]) {
    const side = Float32Array.from({ length: x.length / 2 }, (_, i) => x[i * 2 + c]! * (i < cross ? Math.sin((Math.PI / 2) * (i / cross)) : i > end ? Math.cos((Math.PI / 2) * Math.min(1, (i - end) / cross)) : 1));
    t.lay(side, 0, Math.SQRT1_2, { pan: c === 0 ? -1 : 1, send: 0.3 }, WON.speed);
  }
  t.room({ long: 2.6, bright: 2600, wet: 0.4 });
  return write(t, WON.seconds, WON.lufs, WON.id);
}

/** The track's first bars as the built track has them. The last hundredth of a second goes out, so that no string is cut off with a click. */
const opens = (): string => `${OPENS.id}: ${OPENS.seconds.toFixed(2)} s, ${encode(OPENS.id, ["-v", "error", "-t", String(OPENS.seconds), "-i", join(BUILT, `${TRACK}.webm`), "-af", `afade=t=out:st=${OPENS.seconds - 0.01}:d=0.01`], OPENS.kbit)}`;

/** The pieces that are cut from the built track. */
const CUT: Readonly<Record<string, () => string>> = { [WON.id]: won, [OPENS.id]: opens };

async function make(id: string, offline: boolean): Promise<string> {
  if (id === TRACK) return buildBed(track, track.beds[0] as PinnedBed, offline);
  const cut = CUT[id];
  if (cut !== undefined) {
    const said = existsSync(join(BUILT, `${TRACK}.webm`)) ? "" : `${await make(TRACK, offline)}\n`;
    return said + cut();
  }
  const s = SCORES.find((x) => x.file === id)!;
  return write(played(s), secondsOf(s), s.lufs, s.file);
}

const args = process.argv.slice(2);
const every = [TRACK, ...Object.keys(CUT), ...new Set(SCORES.map((s) => s.file))];
const only = args.filter((a) => !a.startsWith("--"));
const unknown = only.filter((a) => !every.includes(a));
if (unknown.length > 0) throw new Error(`no bed ${unknown.join(", ")}: the beds are ${every.join(", ")}`);
for (const id of every.filter((x) => only.length === 0 || only.includes(x))) console.log(await make(id, args.includes("--offline")));
