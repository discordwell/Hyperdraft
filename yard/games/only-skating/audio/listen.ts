// Only Skating's own sounds as files, a table of what they measure and a sheet of what they look like (ears.ts). From
// yard/, with ffmpeg and ImageMagick on the machine:
//
//   node games/only-skating/audio/listen.ts --out <dir> [--only <word>[,<word>…]] [--alike]
//
// `--only`: the sounds whose names begin so. `--alike`: how alike each two of them are, the most alike first.

import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { RATE, encodeWav } from "../../../packages/client/tools/audio/loudness.ts";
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
