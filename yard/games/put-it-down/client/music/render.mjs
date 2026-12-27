// Writes the music out, for nobody hears a tune by reading it: each state as the page draws it, as a WAV with a picture of it, and a
// table of how loud it is beside the others (the game's own gain, ../music.ts `mix`, comes on top), over time too, how long it took
// to draw and whether its round has a join. From yard/:
//
//   node games/put-it-down/client/music/render.mjs OUT [only]     node games/put-it-down/client/music/render.mjs --read [state]
//
// `--read` writes the tune out bar by bar, as it is played.

import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { foldTail, roundOf } from "../../../../packages/shell/src/audio/player.ts";
import { BEDS, SCORES } from "./states.ts";
import { TUNE, UNDER } from "./tune.ts";

const { OfflineAudioContext } = createRequire(new URL("../../../../packages/client/package.json", import.meta.url))("node-web-audio-api");
const [, , out = "/tmp/put-it-down-music", only = ""] = process.argv;

function read() {
  for (const part of ["a", "a2", "b", "calls", "rises", "door", "down"]) {
    let b = 0, row = [];
    const rows = [];
    for (const [key, beats] of TUNE[part]) {
      if (b >= 4 - 1e-9) [b, row] = [b - 4, (rows.push(row), [])];
      row.push(`${key ?? "."}${beats === 1 ? "" : `(${beats})`}`);
      b += beats;
    }
    rows.push(row);
    console.log(`\n${part}`);
    rows.forEach((r, i) => console.log(`  ${String(i + 1).padStart(2)}  ${(UNDER[part]?.[i] ?? []).join(" ").padEnd(10)} ${r.join(" ")}`));
  }
}

function wav(channels, rate) {
  const n = channels[0].length, ch = channels.length, b = Buffer.alloc(44 + n * ch * 2);
  b.write("RIFF", 0); b.writeUInt32LE(36 + n * ch * 2, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(ch, 22);
  b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * ch * 2, 28); b.writeUInt16LE(ch * 2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(n * ch * 2, 40);
  for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, channels[c][i])) * 32767), 44 + (i * ch + c) * 2);
  return b;
}
async function drawn(id) {
  const b = BEDS[id], ctx = new OfflineAudioContext(2, Math.ceil((b.seconds + b.tail) * b.rate), b.rate);
  await b.draw(ctx);
  const laid = performance.now();
  const all = foldTail(await ctx.startRendering(), b.seconds), n = roundOf(all, b.seconds), loud = 10 ** ((b.level ?? 0) / 20);
  return { laid, rate: b.rate, sides: [0, 1].map((c) => all.getChannelData(c).slice(0, n).map((v) => v * loud)) };
}
function measured(path) {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", path, "-af", "ebur128=peak=true:framelog=quiet", "-f", "null", "-"], { encoding: "utf8" }).stderr;
  const last = r.slice(r.lastIndexOf("Summary:")), num = (re) => Number(re.exec(last)?.[1] ?? NaN);
  return { lufs: num(/I:\s+(-?[\d.]+) LUFS/), range: num(/LRA:\s+(-?[\d.]+)/), peak: num(/Peak:\s+(-?[\d.]+)/) };
}

async function main() {
  mkdirSync(out, { recursive: true });
  const kept = {};
  console.log("state       seconds keys  drawn s   LUFS  range   peak  join  loudness every 6 s, dB");
  const write = (id, sides, rate, took = 0) => {
    const path = join(out, `${id}.wav`), [x] = sides, n = x.length;
    writeFileSync(path, wav(sides, rate));
    let most = 0;
    for (let i = 1; i < rate / 2; i++) most = Math.max(most, Math.abs(x[i] - x[i - 1]), Math.abs(x[n - i] - x[n - i - 1]));
    const m = measured(path), each = 6 * rate, over = [];
    for (let i = 0; i < n; i += each) { let s = 0; const to = Math.min(n, i + each); for (let k = i; k < to; k++) s += x[k] ** 2 + sides[1][k] ** 2; over.push(Math.round(10 * Math.log10(s / 2 / (to - i) + 1e-12))); }
    console.log(`${id.padEnd(10)} ${(n / rate).toFixed(1).padStart(7)} ${String(SCORES[id]?.keys.length ?? "").padStart(5)} ${took.toFixed(2).padStart(8)} ${m.lufs.toFixed(1).padStart(6)} ${m.range.toFixed(1).padStart(6)} ${m.peak.toFixed(1).padStart(6)} ${(Math.abs(x[0] - x[n - 1]) / (most || 1)).toFixed(2).padStart(5)}  ${over.join(" ")}`);
    spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", path, "-lavfi", "showspectrumpic=s=1500x420:legend=0:scale=log:fscale=log:start=50:stop=8000:drange=80", join(out, `${id}.png`)]);
  };
  for (const id of Object.keys(BEDS)) {
    if (!only.split(",").some((o) => id.startsWith(o))) continue;
    const from = performance.now(), { laid, sides, rate } = await drawn(id);
    write(id, sides, rate, (laid - from) / 1000);
    kept[id] = { sides, rate };
  }
  // The two hands together, as a fight has them.
  for (const [low, high] of [["his", "hers"], ["hums", "stuck"]]) for (const n of [0, 2]) {
    const a = kept[low], b = kept[`${high}.${n}`];
    if (a && b) write(`${low === "his" ? "fight" : "lift"}.${n}`, a.sides.map((x, c) => x.map((v, i) => v + b.sides[c][i])), a.rate);
  }
}

if (out === "--read") read(); else await main();
