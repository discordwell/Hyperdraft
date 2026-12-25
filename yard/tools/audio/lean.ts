// `node tools/audio/lean.ts <a built track, .webm or .m4a> <folder>` (from yard/): a track's lean copy, for a page on a slow
// line (packages/shell/src/art/lean.ts says when it plays): about a minute of it that goes round without a seam, in one
// channel, a tenth of the whole one's weight. The copies are committed beside their game, so no build has to make them.
//
// Where it goes round is found, not told: the length after which the track sounds most like itself again.

import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { basename, extname, join } from "node:path";

/** Samples a second the search listens at. */
const HEARS = 8000;
/** The shortest and the longest round, s; where one may begin, s; and how much of the two ends is laid beside each other. */
const ROUND = { from: 48, to: 72 } as const, BEGINS = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 40, 48, 56] as const, BESIDE = 2;
/** How long its end goes over into its beginning, s. */
const OVER = 0.35;

/** Samples a second the copy is cut at. */
const RATE = 48_000;

const ffmpeg = (args: readonly string[], input?: Buffer): Buffer => execFileSync("ffmpeg", ["-v", "error", "-y", ...args], { maxBuffer: 1 << 30, ...(input === undefined ? {} : { input }) });
/** The track in one channel. */
function heard(file: string, rate: number): Float32Array {
  const raw = ffmpeg(["-i", file, "-ac", "1", "-ar", String(rate), "-f", "f32le", "-"]);
  return new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength));
}

/** How alike two stretches of the track are, 1 at the most; `step`: every how many samples are looked at. */
function alike(x: Float32Array, a: number, b: number, n: number, step: number): number {
  let ab = 0, aa = 1e-9, bb = 1e-9;
  for (let i = 0; i < n; i += step) {
    const p = x[a + i]!, q = x[b + i]!;
    ab += p * q;
    aa += p * p;
    bb += q * q;
  }
  return ab / Math.sqrt(aa * bb);
}

/** The round that closes best: where it begins and how long it is, s. */
function roundOf(x: Float32Array): { readonly at: number; readonly long: number; readonly like: number } {
  const n = BESIDE * HEARS, end = x.length - n - 1;
  let best: { readonly at: number; readonly long: number; readonly like: number } = { at: 0, long: ROUND.from, like: -1 };
  for (const at of BEGINS) {
    const a = at * HEARS;
    // The coarse look goes by 4 samples of 8000 a second: a wave of 500 Hz is still told from its neighbour.
    const found: { readonly b: number; readonly like: number }[] = [];
    for (let b = a + ROUND.from * HEARS; b < Math.min(a + ROUND.to * HEARS, end); b += 4) found.push({ b, like: alike(x, a, b, n, 37) });
    found.sort((p, q) => q.like - p.like);
    for (const f of found.slice(0, 12))
      for (let b = f.b - 6; b <= f.b + 6; b++) {
        const like = alike(x, a, b, n, 1);
        if (like > best.like) best = { at, long: (b - a) / HEARS, like };
      }
  }
  return best;
}

const [from, to] = process.argv.slice(2);
if (from === undefined || to === undefined) {
  console.error("usage: node tools/audio/lean.ts <track> <folder>");
  process.exit(2);
}
/** How loud it is as it is heard, LUFS: one channel comes out of both sides. */
const loudness = (input: readonly string[], pcm?: Buffer): number => {
  const said = spawnSync("ffmpeg", ["-hide_banner", "-nostats", ...input, "-af", "ebur128=dualmono=true:framelog=quiet", "-f", "null", "-"], { maxBuffer: 1 << 30, encoding: "utf8", ...(pcm === undefined ? {} : { input: pcm }) }).stderr;
  const lufs = /I:\s+(-?[\d.]+) LUFS/.exec(said.slice(said.lastIndexOf("Integrated loudness")))?.[1];
  if (lufs === undefined) throw new Error(`ffmpeg says no loudness: ${said.slice(-300)}`);
  return Number(lufs);
};

const { at, long, like } = roundOf(heard(from, HEARS)), x = heard(from, RATE);
const [first, n, over] = [Math.round(at * RATE), Math.round(long * RATE), OVER * RATE];
// What comes after its end dies away over its beginning, so that the end runs into the start.
const round = Float32Array.from({ length: n }, (_, i) => (i >= over ? x[first + i]! : (x[first + i]! * i + x[first + n + i]! * (over - i)) / over));
mkdirSync(to, { recursive: true });
const out = join(to, basename(from, extname(from))), raw = ["-f", "f32le", "-ar", String(RATE), "-ac", "1", "-i", "-"];
// As loud as the whole one: the page goes from the one to the other.
const by = 10 ** ((loudness(["-i", from]) - loudness(raw, Buffer.from(round.buffer))) / 20);
const pcm = Buffer.from(round.map((v) => v * by).buffer), input = [...raw, "-map_metadata", "-1"];
ffmpeg([...input, "-c:a", "libopus", "-b:a", "28k", "-vbr", "constrained", "-frame_duration", "60", `${out}.webm`], pcm);
ffmpeg([...input, "-c:a", "aac", "-b:a", "40k", "-movflags", "+faststart", `${out}.m4a`], pcm);
console.log(`${basename(from)}: ${long.toFixed(3)} s from ${at} s on, its ends alike by ${like.toFixed(2)}, ${(20 * Math.log10(by)).toFixed(1)} dB to the whole one's loudness`);
