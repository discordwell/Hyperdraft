// Makes every sound and loop of the game again, as the page draws them, and measures them: nobody can hear a sound by
// reading it. Run from yard/:
//
//   node games/mothlight/client/audio/render.ts OUT [only]
//
// OUT gets a WAV of each take and each loop, a picture of each (its level over its spectrum) and a table: peak, loudness,
// where its energy lies, how much of its tail was cut, and how a loop's join compares with the rest of it. `only`: the
// ones whose id starts so, several with commas between.

import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { levelTake, meter, RATE } from "../../../../packages/shell/src/audio/level.ts";
import { MIX } from "../../../../packages/shell/src/audio/pick.ts";
import { foldTail, roundOf } from "../../../../packages/shell/src/audio/player.ts";
import type { AudioSound } from "../../../../packages/shell/src/game.ts";
import { picture, spectrum } from "./picture.ts";
import { BEDS, SOUNDS } from "./table.ts";

/** Web Audio outside a browser, a dependency of the first game's tools. */
const { OfflineAudioContext } = createRequire(new URL("../../../../packages/client/package.json", import.meta.url))("node-web-audio-api") as { readonly OfflineAudioContext: typeof globalThis.OfflineAudioContext };

const [, , out = "/tmp/mothlight-sound", only = ""] = process.argv;
const picked = (id: string): boolean => only.split(",").some((o) => id.startsWith(o));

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

const dB = (x: number): number => (x > 0 ? 20 * Math.log10(x) : -Infinity);
const show = (x: number, n = 1): string => (Number.isFinite(x) ? x.toFixed(n) : "-inf").padStart(6);

/** Shares of the energy under 200 Hz, to 1 kHz, to 3 kHz and over it. */
export function bands(x: Float32Array, rate: number): readonly number[] {
  const N = 4096;
  const sum = [0, 0, 0, 0];
  const frames = Math.max(1, Math.min(240, Math.floor(x.length / N)));
  const step = Math.max(1, Math.floor((x.length - N) / frames));
  for (let f = 0; f < frames; f++) spectrum(x, f * step, N).forEach((m, i) => (sum[[200, 1000, 3000, Infinity].findIndex((e) => (i * rate) / N < e)]! += m * m));
  const all = sum.reduce((p, q) => p + q, 0) || 1;
  return sum.map((v) => (100 * v) / all);
}

/** What a phone's speaker gives of a sound: a steep cut under 320 Hz. */
export function phone(x: Float32Array, rate: number): Float32Array {
  let y = x;
  for (const q of [0.54, 1.31]) {
    const w = (2 * Math.PI * 320) / rate;
    const al = Math.sin(w) / (2 * q);
    const c = Math.cos(w);
    const [b0, b1, a0, a1, a2] = [(1 + c) / 2, -(1 + c), 1 + al, -2 * c, 1 - al];
    const out = new Float32Array(y.length);
    let [x1, x2, y1, y2] = [0, 0, 0, 0];
    for (let i = 0; i < y.length; i++) {
      const v = (b0 * y[i]! + b1 * x1 + b0 * x2 - a1 * y1 - a2 * y2) / a0;
      [x2, x1, y2, y1] = [x1, y[i]!, y1, v];
      out[i] = v;
    }
    y = out;
  }
  return y;
}

function r128(path: string): { readonly lufs: number; readonly range: number; readonly peak: number } {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", path, "-af", "ebur128=peak=true:framelog=quiet", "-f", "null", "-"], { encoding: "utf8" }).stderr;
  const last = r.slice(r.lastIndexOf("Summary:"));
  const num = (re: RegExp) => Number(re.exec(last)?.[1] ?? NaN);
  return { lufs: num(/I:\s+(-?[\d.]+) LUFS/), range: num(/LRA:\s+(-?[\d.]+)/), peak: num(/Peak:\s+(-?[\d.]+)/) };
}

const rows: string[] = [];
const say = (s: string) => (rows.push(s), console.log(s));

/** One take as the shell levels it. */
export async function take(s: AudioSound, variant: number): Promise<{ readonly data: Float32Array; readonly cut: number }> {
  const ctx = new OfflineAudioContext(1, Math.ceil((RATE * s.ms) / 1000), RATE);
  s.draw(ctx as unknown as BaseAudioContext, variant);
  const data = new Float32Array((await ctx.startRendering()).getChannelData(0));
  let peak = 0;
  for (const x of data) peak = Math.max(peak, Math.abs(x));
  let last = 0;
  for (const x of data.subarray(data.length - Math.round(0.02 * RATE))) last = Math.max(last, Math.abs(x));
  if (!levelTake(data, MIX.busPeak[s.bus] + s.level, MIX.momentaryUnderPeak)) throw new Error("drew silence");
  return { data, cut: dB(last / peak) };
}

export async function loop(id: string): Promise<AudioBuffer> {
  const b = BEDS[id]!;
  const rate = b.rate ?? RATE;
  const ctx = new OfflineAudioContext(2, Math.ceil((b.seconds + (b.tail ?? 0)) * rate), rate);
  await b.draw(ctx as unknown as BaseAudioContext);
  const drawn = foldTail((await ctx.startRendering()) as unknown as AudioBuffer, b.seconds), n = roundOf(drawn, b.seconds);
  const round = ctx.createBuffer(2, n, rate);
  for (const c of [0, 1]) round.copyToChannel(drawn.getChannelData(c).slice(0, n), c);
  return round as unknown as AudioBuffer;
}

async function main(): Promise<void> {
  mkdirSync(out, { recursive: true });
  say("sound              take   ms   peak  loud phone   cut    <200   <1k   <3k   >3k");
  let seconds = 0;
  for (const [id, s] of Object.entries(SOUNDS)) {
    if (!picked(id)) continue;
    const all: Float32Array[] = [];
    for (let v = 0; v < s.variants; v++) {
      const { data, cut } = await take(s, v);
      const m = meter(data);
      seconds += data.length / RATE;
      say(`${id.padEnd(18)} ${String(v).padStart(3)} ${String(s.ms).padStart(5)} ${show(m.peak)} ${show(m.momentary)} ${show(meter(phone(data, RATE)).momentary)} ${show(cut, 0)}  ${bands(data, RATE).map((b) => show(b, 0)).join("")}${cut > -38 ? "  CUT" : ""}`);
      all.push(data);
    }
    const gap = new Float32Array(RATE * 0.12);
    const row = new Float32Array(all.reduce((n, x) => n + x.length + gap.length, 0));
    let at = 0;
    for (const x of all) (row.set(x, at), (at += x.length + gap.length));
    writeFileSync(join(out, `${id}.wav`), wav([row], RATE));
    writeFileSync(join(out, `${id}.png`), picture(row, RATE));
  }
  say(`${seconds.toFixed(0)} s of takes, ${((seconds * RATE * 4) / 1e6).toFixed(1)} MB in the page\n`);
  say("loop            seconds  drawn   LUFS  phone  range   peak   join/body   <200   <1k   <3k   >3k");
  for (const id of Object.keys(BEDS)) {
    if (!picked(id)) continue;
    const t0 = performance.now();
    const b = await loop(id);
    const ms = performance.now() - t0;
    const ch = [b.getChannelData(0), b.getChannelData(1)];
    writeFileSync(join(out, `${id}.wav`), wav(ch, b.sampleRate));
    // The step across the join against the steps of the second around it: a click is a step no other sample takes.
    const x = ch[0]!;
    const n = x.length;
    let most = 0;
    for (let i = 1; i < b.sampleRate / 2; i++) most = Math.max(most, Math.abs(x[i]! - x[i - 1]!), Math.abs(x[n - i]! - x[n - i - 1]!));
    const r = r128(join(out, `${id}.wav`));
    writeFileSync(join(out, "phone.wav"), wav(ch.map((c) => phone(c, b.sampleRate)), b.sampleRate));
    const small = r128(join(out, "phone.wav"));
    say(`${id.padEnd(16)} ${show(b.duration, 2)} ${show(ms / 1000, 2)} ${show(r.lufs)} ${show(small.lufs)} ${show(r.range)} ${show(r.peak)}   ${show(Math.abs(x[0]! - x[n - 1]!) / most, 2)}     ${bands(x, b.sampleRate).map((v) => show(v, 0)).join("")}`);
    writeFileSync(join(out, `${id}.png`), picture(x, b.sampleRate, 1400));
  }
  writeFileSync(join(out, only === "" ? "table.txt" : "part.txt"), `${rows.join("\n")}\n`);
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
