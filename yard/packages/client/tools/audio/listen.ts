// The game's own sounds as files, a table of what they measure and a sheet of what they look like (ears.ts): what an ear
// would be asked. From yard/, with ffmpeg and ImageMagick on the machine:
//
//   node packages/client/tools/audio/listen.ts --out <dir> [--only <word>[,<word>…]] [--alike] [--airs]
//
// `--only`: the sounds whose names begin so. `--alike`: how alike each two of them are, the most alike first. `--airs`: the
// airs of the places instead (src/audio/airs.ts), each a loop and a half, so that its join is in it.

import { spawnSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { AIR_IDS, drawAir } from "../../src/audio/airs.ts";
import { PATCHES, offline, take } from "./draw.ts";
import type { SoundId } from "./draw.ts";
import { alike, heard, picture } from "./ears.ts";
import { RATE, encodeWav } from "./loudness.ts";

const flag = (name: string): string | undefined => {
  const i = process.argv.indexOf(name);
  return i < 0 ? undefined : process.argv[i + 1];
};
const out = flag("--out");
if (out === undefined) throw new Error("--out <dir>: where the files go");
const dir = resolve(out), only = flag("--only")?.split(",");
mkdirSync(dir, { recursive: true });

if (process.argv.includes("--airs")) {
  for (const id of AIR_IDS.filter((a) => only === undefined || only.some((w) => a.startsWith(w)))) {
    const began = performance.now(), b = await drawAir(offline, id), took = performance.now() - began, n = b.length, wav = join(dir, `${id}.wav`);
    const raw = new Float32Array(n * 3);
    for (const c of [0, 1]) for (let x = b.getChannelData(c), i = 0; i < n * 1.5; i++) raw[i * 2 + c] = x[i % n]!;
    const made = spawnSync("ffmpeg", ["-nostdin", "-v", "error", "-y", "-f", "f32le", "-ar", String(b.sampleRate), "-ac", "2", "-i", "pipe:0", wav], { input: Buffer.from(raw.buffer), maxBuffer: 1 << 30 });
    if (made.status !== 0) throw new Error(String(made.stderr));
    spawnSync("ffmpeg", ["-nostdin", "-v", "error", "-y", "-i", wav, "-lavfi", "pan=mono|c0=.5*c0+.5*c1,showspectrumpic=s=1800x240:scale=log:fscale=log:legend=0:start=50:stop=6000:gain=2:drange=70", join(dir, `${id}.png`)]);
    const said = String(spawnSync("ffmpeg", ["-nostdin", "-i", wav, "-af", "ebur128=peak=true", "-f", "null", "-"]).stderr), loud = [...said.matchAll(/M:\s*(-?[\d.]+)/g)].map((m) => Number(m[1])).filter((v) => v > -90).sort((p, q) => p - q), end = said.slice(said.lastIndexOf("Summary"));
    console.log(`${id.padEnd(12)} ${/I:\s+(-?[\d.]+)/.exec(end)?.[1]} LUFS, a moment of it ${loud[Math.floor(loud.length * 0.05)]} to ${loud.at(-1)}, peak ${/Peak:\s+(-?[\d.]+)/.exec(end)?.[1]} dBFS, drawn in ${took.toFixed(0)} ms`);
  }
  process.exit(0);
}

const ids = (Object.keys(PATCHES) as SoundId[]).filter((id) => only === undefined || only.some((w) => id.startsWith(w)));
const first = new Map<string, Float32Array>(), pictures: string[] = [];
let drew = 0, takes = 0, samples = 0;
console.log(`${"sound".padEnd(20)}   ms  attack  peak  loud  <80  -250   -1k   -3k   -6k   >6k   gone   end  step`);
for (const id of ids) {
  const all: Float32Array[] = [];
  for (let v = 0; v < PATCHES[id].variants; v++) {
    const began = performance.now();
    all.push(await take(id, v));
    drew += performance.now() - began;
    takes++;
    samples += all.at(-1)!.length;
  }
  first.set(id, all[0]!);
  for (const [v, x] of all.entries()) {
    const h = heard(x), said = [h.ms.toFixed(0).padStart(5), String(h.attack).padStart(5), h.peak.toFixed(1).padStart(7), h.momentary.toFixed(1).padStart(6), ...h.bands.map((b) => b.toFixed(0).padStart(5)), String(h.gone).padStart(7), h.end.toFixed(0).padStart(5), h.step.toFixed(0).padStart(5)];
    if (v === 0 || process.argv.includes("--takes")) console.log(`${(v === 0 ? id : `  .${v}`).padEnd(20)}${said.join(" ")}`);
  }
  const gap = new Float32Array(RATE * 0.35), row = all.flatMap((t) => [t, gap]), wav = new Float32Array(row.reduce((n, t) => n + t.length, 0));
  row.reduce((n, t) => (wav.set(t, n), n + t.length), 0);
  writeFileSync(join(dir, `${id}.wav`), encodeWav(wav));
  const ppm = join(dir, `${id}.ppm`);
  // As loud as it is drawn, so that what is quiet can be seen into.
  writeFileSync(ppm, picture(all[0]!, 0.5, heard(all[0]!).peak - 8));
  pictures.push("-label", id, ppm);
}
const r = spawnSync("montage", [...pictures, "-tile", flag("--tile") ?? "6x", "-geometry", "+8+6", "-gravity", "West", "-background", "#181820", "-fill", "#ddd", "-pointsize", "14", join(dir, "sheet.png")], { encoding: "utf8" });
if (r.status !== 0) throw new Error(r.stderr);
for (const f of pictures.filter((x) => x.endsWith(".ppm"))) rmSync(f, { force: true });
if (process.argv.includes("--alike")) {
  const rows = ids.flatMap((a, i) => ids.slice(i + 1).map((b) => ({ a, b, k: alike(first.get(a)!, first.get(b)!) }))).sort((x, y) => y.k - x.k);
  for (const x of rows.slice(0, 30)) console.log(`${x.k.toFixed(2)}  ${x.a}  ${x.b}`);
}
console.log(`${takes} takes, ${(samples / RATE).toFixed(0)} s of sound, ${((samples * 4) / 1e6).toFixed(0)} MB held, drawn in ${drew.toFixed(0)} ms; ${join(dir, "sheet.png")}`);
