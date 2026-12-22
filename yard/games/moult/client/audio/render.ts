// Makes the sounds as the page makes them and measures them, since whoever writes them cannot hear them. From yard/:
//
//   node games/moult/client/audio/render.ts OUT [only]
//
// OUT gets a WAV of each sound (its takes one after another) and a picture of its spectrum. Printed for each: its
// peak, its loudness, what a phone's speaker leaves of that, how long until it is at its loudest and until it is
// gone, how much of it the end cut off, and where its energy lies. `only`: ids that begin so, with commas between.

import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { levelTake, meter, RATE } from "../../../../packages/shell/src/audio/level.ts";
import type { AudioSound } from "../../../../packages/shell/src/game.ts";
import { MIX } from "./mix.ts";
import { Filter } from "./matter.ts";
import { SOUNDS } from "./table.ts";

const { OfflineAudioContext } = createRequire(new URL("../../../../packages/client/package.json", import.meta.url))("node-web-audio-api") as { readonly OfflineAudioContext: typeof globalThis.OfflineAudioContext };

const dB = (x: number): number => (x > 0 ? 20 * Math.log10(x) : -99);

export function wav(channels: readonly Float32Array[], rate: number): Buffer {
  const n = channels[0]!.length;
  const ch = channels.length;
  const b = Buffer.alloc(44 + n * ch * 2);
  b.write("RIFF", 0);
  b.writeUInt32LE(36 + n * ch * 2, 4);
  b.write("WAVEfmt ", 8);
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(ch, 22);
  b.writeUInt32LE(rate, 24);
  b.writeUInt32LE(rate * ch * 2, 28);
  b.writeUInt16LE(ch * 2, 32);
  b.writeUInt16LE(16, 34);
  b.write("data", 36);
  b.writeUInt32LE(n * ch * 2, 40);
  for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, channels[c]![i]!)) * 32767), 44 + (i * ch + c) * 2);
  return b;
}

/** What a phone's speaker leaves: nothing much under 350 Hz. */
export function phone(x: Float32Array, rate: number): Float32Array {
  const [one, two] = [new Filter(rate), new Filter(rate)];
  return x.map((v) => (one.step(v, 350, 0.54), two.step(one.high, 350, 1.31), two.high));
}

/** Shares of the energy by band (edges in Hz), %. */
export function shares(x: Float32Array, rate: number, edges: readonly number[]): readonly number[] {
  const bands = [0, ...edges].map((from, i) => {
    const [lo, hi] = [new Filter(rate), new Filter(rate)];
    let sum = 0;
    for (const v of x) {
      let y = v;
      if (from > 0) (lo.step(y, from, 0.7), (y = lo.high));
      if (edges[i] !== undefined) (hi.step(y, edges[i]!, 0.7), (y = hi.low));
      sum += y * y;
    }
    return sum;
  });
  const all = bands.reduce((p, q) => p + q, 0) || 1;
  return bands.map((v) => (100 * v) / all);
}

/** Its level every 2 ms: when it is loudest, and when it has gone 30 dB under that. */
function life(x: Float32Array): { readonly loudest: number; readonly gone: number } {
  const hop = RATE / 500;
  const e = Array.from({ length: Math.floor(x.length / hop) }, (_, i) => Math.sqrt(x.subarray(i * hop, (i + 1) * hop).reduce((s, v) => s + v * v, 0) / hop));
  const most = Math.max(...e);
  return { loudest: 2 * e.indexOf(most), gone: 2 * (e.findLastIndex((v) => v > most * 0.0316) + 1) };
}

export async function take(s: AudioSound, variant: number): Promise<{ readonly x: Float32Array; readonly cut: number; readonly ms: number }> {
  const from = performance.now();
  const ctx = new OfflineAudioContext(1, Math.ceil((RATE * s.ms) / 1000), RATE);
  s.draw(ctx as unknown as BaseAudioContext, variant);
  const ms = performance.now() - from;
  const x = new Float32Array((await ctx.startRendering()).getChannelData(0));
  const peak = x.reduce((p, v) => Math.max(p, Math.abs(v)), 0);
  const tail = Math.round(0.1 * x.length);
  const cut = dB(x.subarray(x.length - tail, x.length - Math.round(tail * 0.8)).reduce((p, v) => Math.max(p, Math.abs(v)), 0) / peak);
  if (!levelTake(x, MIX.busPeak[s.bus] + s.level, MIX.momentaryUnderPeak)) throw new Error("drew silence");
  return { x, cut, ms };
}

const n = (v: number, w = 6, d = 1): string => v.toFixed(d).padStart(w);

if (import.meta.url === `file://${process.argv[1]}`) {
  const [, , out = "/tmp/moult-sound", only = ""] = process.argv;
  mkdirSync(out, { recursive: true });
  const rows = ["sound              ms  draw   peak   loud  phone  loudest  gone   cut | <150 <500 <1.5k <4k  >4k"];
  let drawn = 0;
  for (const [id, s] of Object.entries(SOUNDS)) {
    if (!only.split(",").some((o) => id.startsWith(o))) continue;
    const takes = [];
    for (let v = 0; v < s.variants; v++) takes.push(await take(s, v));
    drawn += takes.reduce((p, t) => p + t.ms, 0);
    const { x, cut, ms } = takes[0]!;
    const m = meter(x);
    const l = life(x);
    const apart = Math.max(...takes.map((t) => meter(t.x).momentary)) - Math.min(...takes.map((t) => meter(t.x).momentary));
    rows.push(`${id.padEnd(16)} ${String(s.ms).padStart(4)} ${n(ms, 5, 0)} ${n(m.peak)} ${n(m.momentary)} ${n(meter(phone(x, RATE)).momentary)} ${n(l.loudest, 7, 0)} ${n(l.gone, 6, 0)} ${n(cut, 6, 0)} | ${shares(x, RATE, [150, 500, 1500, 4000]).map((v) => n(v, 4, 0)).join(" ")}${cut > -34 ? "  CUT" : ""}${apart > 2.5 ? `  takes ${apart.toFixed(1)} dB apart` : ""}`);
    const gap = Math.round(0.15 * RATE);
    const all = new Float32Array(takes.reduce((p, t) => p + t.x.length + gap, 0));
    let at = 0;
    for (const t of takes) (all.set(t.x, at), (at += t.x.length + gap));
    const file = join(out, `${id}.wav`);
    writeFileSync(file, wav([all], RATE));
    spawnSync("ffmpeg", ["-y", "-v", "error", "-i", file, "-lavfi", "showspectrumpic=s=900x420:legend=0:scale=log:fscale=log:start=60:stop=12000:gain=4", join(out, `${id}.png`)]);
  }
  rows.push(`${drawn.toFixed(0)} ms to draw them all`);
  console.log(rows.join("\n"));
  writeFileSync(join(out, only === "" ? "table.txt" : "part.txt"), `${rows.join("\n")}\n`);
}
