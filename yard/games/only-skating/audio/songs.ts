// Only Skating's music made ready for its page, from yard/, with ffmpeg on the machine:
//
//   node games/only-skating/audio/songs.ts <folder> [<song> ...]
//
// Each `<folder>/<song>.wav` becomes one file in two formats (songs/<song>.webm and .m4a, beside this file: the site's build takes yard/ and the folder of the paintings along and nothing else of art-runs/, and the first sixteen songs went live without a sound, 2027-01-02)
// its pieces in client/songs.gen.ts, and its files in client/song-files.gen.ts, by which a build that has one of them not fails. A further song is its wav, its name in client/tune.ts `SONGS`, and this run with that name;
// another take of one is its wav laid over the last and the same run.
//
// A song is heard whole, and goes round where no other follows, without a hole: where it leaves off and where it goes on from are found,
// the two places that sound most alike, to the sample. The file is its pieces one after another, each a whole small file the page decodes by
// itself (client/song.ts), since a browser's own loop of a file leaves one, and a whole song decoded takes 65 MB of a phone.

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { PAD, RATE, type SongCut, type SongCuts } from "../client/song.ts";
import { SONGS as KEPT } from "../client/songs.gen.ts";
import { ALL } from "../client/tune.ts";

/** How loud each is over its whole length, LUFS, as the shell's other tracks are (skin.ts `musicLufs`), and its true peak, dBTP. */
const LOUD = { lufs: -18, peak: -2 } as const;
/** The first piece, which the page waits for, and every other at the most, s. */
const FIRST = 9, PIECE = 20;
/** Up to where it may go on from, s from its start; how much of its end it may lose, s; and the stretch that is laid beside another, before the place and after it, s: of what strikes, and of its chords, which are slower. */
const BACK = { to: 48 } as const, LOSES = 50, BESIDE = { before: 1.5, after: 4.5 } as const, CHORDS = { before: 2, after: 7 } as const;
/** What a difference of its chords weighs beside one of what strikes, and a second of its end that is never heard. */
const WEIGHS = { chords: 1.5, lost: 0.006 } as const;
/** What a place is listened to by: frames a second, the window, samples at `HEARS`, and bands. */
const FRAMES = 100, HEARS = 12_000, WINDOW = 512, BANDS = 24, LONG = 4096, TONES = 12;

const OUT = resolve(import.meta.dirname, "songs"), TABLE = resolve(import.meta.dirname, "../client/songs.gen.ts"), FILES = resolve(import.meta.dirname, "../client/song-files.gen.ts");

function ffmpeg(args: readonly string[], input?: Buffer): { readonly out: Buffer; readonly said: string } {
  const r = spawnSync("ffmpeg", ["-nostdin", "-hide_banner", "-y", ...args].filter((a) => input === undefined || a !== "-nostdin"), { ...(input === undefined ? {} : { input }), maxBuffer: 1 << 30 });
  if (r.status !== 0) throw new Error(`ffmpeg ${args.join(" ")}: ${String(r.stderr).slice(-400)}`);
  return { out: r.stdout, said: String(r.stderr) };
}
const floats = (raw: Buffer): Float32Array => new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength));
const raw = (x: Float32Array): Buffer => Buffer.from(x.buffer, x.byteOffset, x.byteLength);
const STEREO = ["-f", "f32le", "-ar", String(RATE), "-ac", "2"] as const;

/** Both channels, one sample of each after the other. */
const read = (file: string): Float32Array => floats(ffmpeg(["-v", "error", "-i", file, ...STEREO, "pipe:1"]).out);
function measured(x: Float32Array): { readonly lufs: number; readonly peak: number } {
  const said = ffmpeg([...STEREO, "-i", "pipe:0", "-af", "ebur128=peak=true", "-f", "null", "-"], raw(x)).said, last = said.slice(said.lastIndexOf("Summary"));
  return { lufs: Number(/I:\s+(-?[\d.]+)/.exec(last)![1]), peak: Number(/Peak:\s+(-?[\d.]+)/.exec(last)![1]) };
}

/** Without the silence before it and after it. */
function heard(x: Float32Array): Float32Array {
  const long = RATE / 50, n = Math.floor(x.length / 2 / long), loud = Array.from({ length: n }, (_, i) => Math.hypot(...x.subarray(i * long * 2, (i + 1) * long * 2)) / Math.sqrt(long * 2)), most = Math.max(...loud), is = (v: number): boolean => v > most / 250;
  return x.slice(Math.max(0, loud.findIndex(is) - 1) * long * 2, Math.min(n, loud.findLastIndex(is) + 15) * long * 2);
}
/** In one channel at `HEARS`. */
function thin(x: Float32Array): Float32Array {
  const k = RATE / HEARS, out = new Float32Array(Math.floor(x.length / 2 / k));
  for (let i = 0; i < out.length; i++) {
    let s = 0;
    for (let j = 0; j < 2 * k; j++) s += x[2 * k * i + j]!;
    out[i] = s / (2 * k);
  }
  return out;
}

/** What is heard every hundredth of a second: how much there is in each band, from the lowest up, in Bel. */
function heardIn(x: Float32Array): Float32Array {
  const hop = HEARS / FRAMES, n = Math.floor((x.length - WINDOW) / hop), out = new Float32Array(n * BANDS), edges = Array.from({ length: BANDS + 1 }, (_, b) => Math.round(2 * (WINDOW / 2 / 2) ** (b / BANDS)));
  const hann = Float32Array.from({ length: WINDOW }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / WINDOW)), re = new Float64Array(WINDOW), im = new Float64Array(WINDOW);
  for (let f = 0; f < n; f++) {
    for (let i = 0; i < WINDOW; i++) (re[i] = x[f * hop + i]! * hann[i]!), (im[i] = 0);
    fft(re, im);
    for (let b = 0; b < BANDS; b++) {
      let e = 1e-7;
      for (let k = edges[b]!; k < Math.max(edges[b]! + 1, edges[b + 1]!); k++) e += re[k]! ** 2 + im[k]! ** 2;
      out[f * BANDS + b] = Math.log10(e);
    }
  }
  return out;
}
function fft(re: Float64Array, im: Float64Array): void {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) [re[i], re[j], im[i], im[j]] = [re[j]!, re[i]!, im[j]!, im[i]!];
  }
  for (let len = 2; len <= n; len <<= 1) {
    const a = (-2 * Math.PI) / len;
    for (let i = 0; i < n; i += len)
      for (let k = 0; k < len / 2; k++) {
        const c = Math.cos(a * k), s = Math.sin(a * k), u = i + k, v = u + len / 2, x = re[v]! * c - im[v]! * s, y = re[v]! * s + im[v]! * c;
        (re[v] = re[u]! - x), (im[v] = im[u]! - y), (re[u]! += x), (im[u]! += y);
      }
  }
}
/** Which of the twelve tones are heard, every tenth of a second, as one direction among them. */
function tonesIn(x: Float32Array): Float32Array {
  const hop = HEARS / 10, n = Math.floor((x.length - LONG) / hop), out = new Float32Array(n * TONES), re = new Float64Array(LONG), im = new Float64Array(LONG);
  for (let f = 0; f < n; f++) {
    const begin = Math.max(0, f * hop - (LONG - WINDOW) / 2), v = new Float64Array(TONES);
    for (let i = 0; i < LONG; i++) (re[i] = x[begin + i]! * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / LONG))), (im[i] = 0);
    fft(re, im);
    for (let k = Math.ceil((60 * LONG) / HEARS); k < (1500 * LONG) / HEARS; k++) v[(((Math.round(12 * Math.log2((k * HEARS) / LONG / 440)) % TONES) + TONES) % TONES)]! += Math.hypot(re[k]!, im[k]!);
    const mean = v.reduce((a, b) => a + b, 0) / TONES, long = Math.hypot(...v.map((a) => a - mean)) + 1e-6;
    for (let t = 0; t < TONES; t++) out[f * TONES + t] = (v[t]! - mean) / long;
  }
  return out;
}
/** How much begins in each frame, all bands together: a stroke stands out. */
function strokes(h: Float32Array): Float32Array {
  const n = h.length / BANDS;
  return Float32Array.from({ length: n }, (_, f) => (f < 2 ? 0 : Array.from({ length: BANDS }, (_, b) => Math.max(0, h[f * BANDS + b]! - h[(f - 2) * BANDS + b]!)).reduce((a, b) => a + b, 0)));
}

/** Where it goes on from and where it leaves off, frames, and how unlike the two are. */
function round(h: Float32Array, c: Float32Array): { readonly from: number; readonly to: number; readonly off: number } {
  const n = Math.min(h.length / BANDS, (c.length / TONES) * 10), before = BESIDE.before * FRAMES, after = BESIDE.after * FRAMES, span = before + after, begins = strokes(h), slow = { before: CHORDS.before * FRAMES, after: CHORDS.after * FRAMES };
  let best = { from: 0, to: 0, off: Infinity };
  const most = Math.min(BACK.to * FRAMES, Math.floor(n / 3));
  for (let lag = Math.max(n - LOSES * FRAMES - most, Math.floor(n * 0.45)); lag < n - slow.after - slow.before; lag++) {
    const end = Math.min(most + slow.after, n - lag), d = new Float64Array(end + 1), tone = new Float64Array(end + 1);
    for (let f = 0; f < end; f++) {
      let s = 0;
      for (let b = 0; b < BANDS; b++) s += (h[f * BANDS + b]! - h[(f + lag) * BANDS + b]!) ** 2;
      d[f + 1] = d[f]! + s / BANDS;
      let as = 0;
      const a = Math.floor(f / 10) * TONES, b = Math.floor((f + lag) / 10) * TONES;
      for (let t = 0; t < TONES; t++) as += c[a + t]! * c[b + t]!;
      tone[f + 1] = tone[f]! + 1 - as;
    }
    for (let from = slow.before; from + slow.after < end; from++) {
      // What is lost of its end is never heard: half a minute of that weighs as much as a fair difference between the two places.
      const off = (d[from + after]! - d[from - before]!) / span + (WEIGHS.chords * (tone[from + slow.after]! - tone[from - slow.before]!)) / (slow.after + slow.before) + WEIGHS.lost * ((n - lag - from) / FRAMES);
      if (off < best.off) best = { from, to: from + lag, off };
    }
  }
  // At the strongest stroke near by, in both places.
  let at = 0;
  for (let k = -60; k <= 60; k++) if (best.from + k > 2 && best.to + k < n && begins[best.from + k]! + begins[best.to + k]! > begins[best.from + at]! + begins[best.to + at]!) at = k;
  return { from: best.from + at, to: best.to + at, off: best.off };
}
/** The same to the sample: where the two places lie best on each other. */
function exactly(x: Float32Array, from: number, to: number): number {
  const a = Math.round((from * HEARS) / FRAMES), b = Math.round((to * HEARS) / FRAMES), long = HEARS * 1.2, rise = (i: number): number => Math.max(0, Math.abs(x[i] ?? 0) - Math.abs(x[i - 1] ?? 0));
  let best = { k: 0, s: -Infinity };
  for (let k = -180; k <= 180; k++) {
    let s = 0;
    for (let i = -600; i < long; i += 1) s += rise(a + i) * rise(b + i + k);
    if (s > best.s) best = { k, s };
  }
  return b + best.k - a;
}
/** Where it is at its strongest after something weaker, in the round: a boss comes in with that. */
function strongest(h: Float32Array, from: number, to: number): number {
  const n = h.length / BANDS, loud = new Float64Array(n + 1), begins = strokes(h);
  for (let f = 0; f < n; f++) loud[f + 1] = loud[f]! + Array.from({ length: BANDS }, (_, b) => h[f * BANDS + b]!).reduce((a, b) => a + b, 0) / BANDS;
  const mean = (a: number, b: number): number => (loud[b]! - loud[a]!) / (b - a);
  let best = { at: from, s: -Infinity };
  for (let f = from; f < to - 20 * FRAMES; f++) {
    const s = mean(f, f + 9 * FRAMES) + 0.35 * (mean(f, f + 9 * FRAMES) - mean(Math.max(0, f - 3 * FRAMES), Math.max(1, f)));
    if (s > best.s) best = { at: f, s };
  }
  let at = best.at;
  for (let k = -50; k <= 50; k++) if (begins[best.at + k]! > begins[at]!) at = best.at + k;
  return at;
}

/** Its pieces' ends, samples: at each of `ends`, and so often between them that none is longer than it may be. */
function pieces(ends: readonly number[]): readonly number[] {
  const all = [...new Set(ends)].sort((a, b) => a - b), out = [0];
  for (const [i, end] of all.entries()) {
    const begin = i === 0 ? 0 : all[i - 1]!, first = begin === 0 && end > FIRST * 1.5 * RATE ? FIRST * RATE : begin;
    if (first > begin) out.push(first);
    const n = Math.max(1, Math.ceil((end - first) / (PIECE * RATE)));
    for (let k = 1; k <= n; k++) out.push(Math.round(first + ((end - first) * k) / n));
  }
  return out;
}

const CODEC = { webm: ["-c:a", "libopus", "-b:a", "96k", "-application", "audio", "-f", "webm"], m4a: ["-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", "-f", "ipod"] } as const;

function make(song: string, wav: string, tmp: string): SongCuts {
  const whole = heard(read(wav)), x = thin(whole), h = heardIn(x), { from, to, off } = round(h, tonesIn(x)), lag = exactly(x, from, to) * (RATE / HEARS);
  const back = Math.round((from * RATE) / FRAMES), end = back + lag, strong = Math.round((strongest(h, from, to) * RATE) / FRAMES);
  const last = whole.length / 2, was = measured(whole), dB = Math.min(LOUD.lufs - was.lufs, LOUD.peak - was.peak), k = 10 ** (dB / 20);
  const all = Float32Array.from(whole, (v) => v * k), ends = pieces([back, strong, end, last]), files = { webm: [] as Buffer[], m4a: [] as Buffer[] }, cuts: SongCut[] = [];
  let at = { webm: 0, m4a: 0 };
  for (let i = 1; i < ends.length; i++) {
    // A little of what is round each piece goes with it, for the page to go over from one into the next in.
    const [a, b] = [ends[i - 1]!, ends[i]!], part = new Float32Array((b - a + 2 * PAD) * 2);
    for (let s = 0; s < part.length; s++) part[s] = all[(a - PAD) * 2 + s] ?? 0;
    const sized = { webm: [0, 0] as readonly [number, number], m4a: [0, 0] as readonly [number, number] };
    for (const kind of ["webm", "m4a"] as const) {
      const f = join(tmp, `part.${kind}`);
      ffmpeg(["-v", "error", ...STEREO, "-i", "pipe:0", "-map_metadata", "-1", "-fflags", "+bitexact", "-flags:a", "+bitexact", ...CODEC[kind], f], raw(part));
      const bytes = readFileSync(f);
      files[kind].push(bytes);
      sized[kind] = [at[kind], bytes.length];
      at = { ...at, [kind]: at[kind] + bytes.length };
    }
    cuts.push({ samples: b - a, ...sized });
  }
  mkdirSync(OUT, { recursive: true });
  for (const kind of ["webm", "m4a"] as const) writeFileSync(join(OUT, `${song}.${kind}`), Buffer.concat(files[kind]));
  const s = (n: number): string => (n / RATE).toFixed(2);
  console.log(`${song}: ${s(whole.length / 2)} s, alone it goes on from ${s(back)} at ${s(end)} (unlike by ${off.toFixed(3)}), strongest from ${s(strong)}; ${was.lufs} LUFS, ${dB.toFixed(1)} dB; ${cuts.length} pieces, ${(at.webm / 1e6).toFixed(2)} and ${(at.m4a / 1e6).toFixed(2)} MB`);
  return { from: ends.indexOf(back), to: ends.indexOf(end), strong: ends.indexOf(strong), cuts };
}

const [folder, ...names] = process.argv.slice(2);
if (folder === undefined) throw new Error("songs.ts <folder of wavs> [song ...]");
const wanted = names.length === 0 ? ALL.filter((s) => existsSync(join(folder, `${s}.wav`))) : names, strange = wanted.filter((s) => !ALL.includes(s));
if (strange.length > 0) throw new Error(`no song ${strange.join(", ")} in client/tune.ts: ${ALL.join(", ")}`);
const made: Record<string, SongCuts> = { ...KEPT }, tmp = mkdtempSync(join(tmpdir(), "songs-"));
try {
  for (const song of wanted) made[song] = make(song, join(folder, `${song}.wav`), tmp);
} finally {
  rmSync(tmp, { recursive: true });
}
const line = (c: SongCut): string => `      { samples: ${c.samples}, webm: [${c.webm.join(", ")}], m4a: [${c.m4a.join(", ")}] },`;
const there = ALL.filter((s) => made[s] !== undefined), SAID = "// Written by audio/songs.ts";
writeFileSync(TABLE, `${SAID}: where each song goes round, where it is strongest, and its pieces. Not by hand.\n\nimport type { SongCuts } from "./song.ts";\n\nexport const SONGS = {\n${there.map((s) => `  ${JSON.stringify(s)}: {\n    from: ${made[s]!.from},\n    to: ${made[s]!.to},\n    strong: ${made[s]!.strong},\n    cuts: [\n${made[s]!.cuts.map(line).join("\n")}\n    ],\n  },`).join("\n")}\n} as const satisfies Readonly<Record<string, SongCuts>>;\n`);
const named = (s: string, kind: string): string => `${s.replaceAll("-", "_")}_${kind}`;
writeFileSync(FILES, `${SAID}: the songs' files. Each is imported by its name, so that a build without it fails: the site's was made once with none of them, and the page went on without a word (2027-01-02). Not by hand.\n\n${there.flatMap((s) => ["webm", "m4a"].map((kind) => `import ${named(s, kind)} from "../audio/songs/${s}.${kind}?url";\n`)).join("")}import type { SongFiles } from "./song.ts";\nimport type { SONGS } from "./songs.gen.ts";\n\nexport const FILES: Readonly<Record<keyof typeof SONGS, SongFiles>> = {\n${there.map((s) => `  ${JSON.stringify(s)}: { webm: ${named(s, "webm")}, m4a: ${named(s, "m4a")} },`).join("\n")}\n};\n`);
