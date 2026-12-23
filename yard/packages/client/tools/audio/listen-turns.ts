// Whole turns of Harrow, and a whole session of it, as files, each sound of them written down with its moment (turns.ts), how loud the whole is and a
// picture of it. From yard/, with ffmpeg and ImageMagick on the machine:
//
//   node packages/client/tools/audio/listen-turns.ts --out <dir> [--only <word>[,<word>…]] [--fast] [--stems] [--quiet]
//
// `--stems`: the effects alone and the tune and air alone, as files too, and how far each sound stands over the tune and
// air. `--quiet`: only how loud each is.

import { spawnSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { heard, over, picture } from "./ears.ts";
import { PATCHES, take } from "./draw.ts";
import type { SoundId } from "./draw.ts";
import type { Turn } from "./turns.ts";
import "./tsx.ts";

const { RATE, SCRIPTS, played } = await import("./turns.ts");

const flag = (name: string): string | undefined => {
  const i = process.argv.indexOf(name);
  return i < 0 ? undefined : process.argv[i + 1];
};
const has = (name: string): boolean => process.argv.includes(name);
const out = flag("--out");
if (out === undefined) throw new Error("--out <dir>: where the files go");
const dir = resolve(out), only = flag("--only")?.split(","), speed = has("--fast") ? "fast" : "normal";
mkdirSync(dir, { recursive: true });

const mono = (t: Turn): Float32Array => Float32Array.from(t.channels[0]!, (v, i) => (v + t.channels[1]![i]!) / 2);

function ffmpeg(args: readonly string[], input?: Buffer): string {
  const r = spawnSync("ffmpeg", ["-nostdin", "-y", ...args], { ...(input === undefined ? {} : { input }), maxBuffer: 1 << 30 });
  if (r.status !== 0) throw new Error(`ffmpeg ${args.join(" ")}: ${r.stderr}`);
  return String(r.stderr);
}

/** Writes it down as a file and a picture, four seconds to a row, and says how loud it is. */
function write(name: string, t: Turn): string {
  const wav = join(dir, `${name}.wav`), x = mono(t), both = new Float32Array(x.length * 2);
  t.channels.forEach((c, i) => c.forEach((v, k) => (both[k * 2 + i] = v)));
  ffmpeg(["-v", "error", "-f", "f32le", "-ar", String(RATE), "-ac", "2", "-i", "pipe:0", wav], Buffer.from(both.buffer));
  const rows = Array.from({ length: Math.ceil(x.length / RATE / 4) }, (_, i) => {
    const row = join(dir, `${name}.${i}.ppm`), part = new Float32Array(4 * RATE);
    part.set(x.subarray(i * 4 * RATE, (i + 1) * 4 * RATE));
    writeFileSync(row, picture(part, 0.45, -20, 60));
    return row;
  });
  const laid = spawnSync("montage", [...rows, "-tile", "1x", "-geometry", "+0+3", "-background", "#181820", join(dir, `${name}.png`)], { encoding: "utf8" });
  if (laid.status !== 0) throw new Error(laid.stderr);
  for (const r of rows) rmSync(r);
  const said = ffmpeg(["-i", wav, "-af", "ebur128=peak=true", "-f", "null", "-"]), last = said.slice(said.lastIndexOf("Summary"));
  return `${name.padEnd(24)} ${(x.length / RATE).toFixed(1).padStart(5)} s  ${/I:\s+(-?[\d.]+)/.exec(last)?.[1]} LUFS  peak ${/Peak:\s+(-?[\d.]+)/.exec(last)?.[1]} dBFS`;
}

for (const script of SCRIPTS.filter((s) => only === undefined || only.some((w) => s.name.startsWith(w)))) {
  const t = await played(script, { speed });
  console.log(write(t.name, t));
  if (has("--quiet")) continue;
  let stand: ((s: Turn["started"][number]) => string) | null = null;
  if (has("--stems")) {
    const fx = await played(script, { speed, volumes: { music: 0, ambience: 0 } }), under = await played(script, { speed, volumes: { effects: 0, ui: 0 } }), [a, b] = [mono(fx), mono(under)];
    console.log(`${write(`${t.name}.effects`, fx)}\n${write(`${t.name}.under`, under)}`);
    const peaks = new Map<string, number>();
    for (const id of new Set(t.started.map((s) => s.sound.replace(/\.\d+$/, "")))) if (id in PATCHES) peaks.set(id, heard(await take(id as SoundId, 0)).at / 1000);
    stand = (s) => {
      const o = over(a, b, Math.max(0, s.at + (peaks.get(s.sound.replace(/\.\d+$/, "")) ?? 0) - 0.05), 100);
      return ` ${o.db.toFixed(0).padStart(4)} dB at ${o.hz}`;
    };
  }
  const rows = [...t.started.map((s) => ({ at: s.at, say: `  ${s.sound}${s.gain === 0 ? "" : ` ${s.gain > 0 ? "+" : ""}${s.gain} dB`}`.padEnd(32) + (stand?.(s) ?? "") + (s.what === "played" ? "" : `  ${s.what}`) + `  ${s.from}` })), ...t.pressed.map((p) => ({ at: p.at, say: `PRESS ${p.key}` }))].sort((x, y) => x.at - y.at);
  for (const r of rows) console.log(`${r.at.toFixed(3).padStart(8)}  ${r.say}`);
}
// The client it played keeps its clocks running, and Node waits for them for good.
process.exit(0);
