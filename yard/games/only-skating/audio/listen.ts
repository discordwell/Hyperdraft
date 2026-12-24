// Only Skating's own sounds as files, a table of what they measure and a sheet of what they look like (ears.ts). From
// yard/, with ffmpeg and ImageMagick on the machine:
//
//   node games/only-skating/audio/listen.ts --out <dir> [--only <word>[,<word>…]] [--alike] [--beds]
//
// `--only`: the sounds whose names begin so. `--alike`: how alike each two of them are, the most alike first. `--beds`: the
// airs of the places and the drum at a boss's gate instead (beds.ts), each a loop and a half, so that its join is in it.

import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { RATE, encodeWav } from "../../../packages/client/tools/audio/loudness.ts";
import { OfflineAudioContext } from "../../../packages/client/tools/audio/render-sfx.ts";
import { AIR, GATE } from "./beds.ts";
import { alike, heard, picture } from "./ears.ts";
import { SOUNDS, take } from "./table.ts";

const flag = (name: string): string | undefined => {
  const i = process.argv.indexOf(name);
  return i < 0 ? undefined : process.argv[i + 1];
};
const out = flag("--out");
if (out === undefined) throw new Error("--out <dir>: where the files go");
const dir = resolve(out), only = flag("--only")?.split(",");
mkdirSync(dir, { recursive: true });

if (process.argv.includes("--beds")) {
  for (const [id, bed] of Object.entries({ ...AIR, ...GATE })) {
    if (!("draw" in bed) || !(only === undefined || only.some((w) => id.startsWith(w)))) continue;
    const rate = bed.rate ?? RATE, ctx = new OfflineAudioContext(2, Math.ceil((bed.seconds + (bed.tail ?? 0)) * rate), rate), began = performance.now();
    await bed.draw(ctx as unknown as BaseAudioContext);
    const drawn = await ctx.startRendering(), took = performance.now() - began, n = Math.round(bed.seconds * rate), wav = join(dir, `${id}.wav`);
    const loops = [0, 1].map((c) => {
      const x = drawn.getChannelData(c), one = x.slice(0, n);
      for (let i = n; i < x.length; i++) one[i - n]! += x[i]!;
      const out = new Float32Array(Math.round(n * 1.5));
      out.set(one);
      out.set(one.subarray(0, out.length - n), n);
      return out;
    });
    const raw = new Float32Array(loops[0]!.length * 2);
    loops.forEach((x, c) => x.forEach((v, i) => (raw[i * 2 + c] = v)));
    const made = spawnSync("ffmpeg", ["-nostdin", "-v", "error", "-y", "-f", "f32le", "-ar", String(rate), "-ac", "2", "-i", "pipe:0", wav], { input: Buffer.from(raw.buffer), maxBuffer: 1 << 30 });
    if (made.status !== 0) throw new Error(String(made.stderr));
    spawnSync("ffmpeg", ["-nostdin", "-v", "error", "-y", "-i", wav, "-lavfi", "pan=mono|c0=.5*c0+.5*c1,showspectrumpic=s=1800x360:scale=log:fscale=log:legend=0:start=50:stop=6000:gain=2:drange=70", join(dir, `${id}.png`)]);
    const said = String(spawnSync("ffmpeg", ["-nostdin", "-i", wav, "-af", "ebur128=peak=true", "-f", "null", "-"]).stderr), loud = [...said.matchAll(/M:\s*(-?[\d.]+)/g)].map((m) => Number(m[1])).filter((v) => v > -90).sort((a, b) => a - b), end = said.slice(said.lastIndexOf("Summary"));
    console.log(`${id.padEnd(12)} ${bed.seconds} s  ${/I:\s+(-?[\d.]+)/.exec(end)?.[1]} LUFS, a moment of it ${loud[Math.floor(loud.length * 0.05)]} to ${loud.at(-1)}, peak ${/Peak:\s+(-?[\d.]+)/.exec(end)?.[1]} dBFS, drawn in ${took.toFixed(0)} ms`);
  }
  process.exit(0);
}

const ids = Object.keys(SOUNDS).filter((id) => only === undefined || only.some((w) => id.startsWith(w)));
const first = new Map<string, Float32Array>(), pictures: string[] = [];
console.log(`${"sound".padEnd(20)}   ms  attack  peak  loud  <80  -250   -1k   -3k   -6k   >6k   gone   end  step`);
for (const id of ids) {
  const takes: Float32Array[] = [];
  for (let v = 0; v < Math.max(1, SOUNDS[id]!.variants); v++) takes.push(await take(id, v));
  first.set(id, takes[0]!);
  for (const [v, x] of takes.entries()) {
    const h = heard(x), said = [h.ms.toFixed(0).padStart(5), String(h.attack).padStart(5), h.peak.toFixed(1).padStart(7), h.momentary.toFixed(1).padStart(6), ...h.bands.map((b) => b.toFixed(0).padStart(5)), String(h.gone).padStart(7), h.end.toFixed(0).padStart(5), h.step.toFixed(0).padStart(5)];
    console.log(`${(v === 0 ? id : `  .${v}`).padEnd(20)}${said.join(" ")}`);
  }
  const gap = new Float32Array(RATE * 0.35), row = takes.flatMap((t) => [t, gap]), wav = new Float32Array(row.reduce((n, t) => n + t.length, 0));
  row.reduce((n, t) => (wav.set(t, n), n + t.length), 0);
  writeFileSync(join(dir, `${id}.wav`), encodeWav(wav));
  const ppm = join(dir, `${id}.ppm`);
  writeFileSync(ppm, picture(takes[0]!));
  pictures.push("-label", id, ppm);
}
const r = spawnSync("montage", [...pictures, "-tile", "4x", "-geometry", "+8+6", "-gravity", "West", "-background", "#181820", "-fill", "#ddd", "-pointsize", "14", join(dir, "sheet.png")], { encoding: "utf8" });
if (r.status !== 0) throw new Error(r.stderr);
if (process.argv.includes("--alike")) {
  const rows = ids.flatMap((a, i) => ids.slice(i + 1).map((b) => ({ a, b, k: alike(first.get(a)!, first.get(b)!) }))).sort((x, y) => y.k - x.k);
  for (const x of rows.slice(0, 24)) console.log(`${x.k.toFixed(2)}  ${x.a}  ${x.b}`);
}
console.log(join(dir, "sheet.png"));
