// Last Train's sound as files, for somebody to judge by ear and for a tool to measure: each of its own sounds, its takes
// in a row, and whole turns as the page plays them, over a song (listen-turns.tsx). Run from yard/, with ffmpeg on the machine:
//
//   node games/last-train/audio/listen.ts --out <dir> [--song <name>] [--stems] [--fast] [--turns]
//
// It prints each file's loudness and true peak, and every sound of each turn with its time. `--song`: which of them
// (client/tune.ts), from its strongest bars on; a-fight else. `--stems`: each turn's effects alone and its music alone as
// two more files, to see what covers what. `--fast`: the turns at the speed Fast. `--turns`: they alone.

import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { RATE } from "../../../packages/client/tools/audio/loudness.ts";
import { OfflineAudioContext } from "../../../packages/client/tools/audio/render-sfx.ts";
import { loadClientWith } from "../../../packages/shell/node/load.ts";
import { ebur128 } from "../../../tools/audio/report.ts";
import { PAD } from "../../../packages/shell/src/audio/songs.ts";
import { SONGS } from "../client/songs.gen.ts";
import { HAND } from "./hand.ts";
import { SOUNDS } from "./sounds.ts";
import { audio } from "./table.ts";

type Turn = { readonly name: string; readonly channels: readonly Float32Array[]; readonly started: readonly { readonly at: number; readonly sound: string; readonly rate: number; readonly gain: number }[] };
type Turns = { turns(client: unknown, ctx: unknown, song: readonly Float32Array[], set: { readonly music: number; readonly effects: number; readonly speed: "normal" | "fast" }): Promise<readonly Turn[]> };

/** Between one take and the next, s. */
const GAP = 0.45;

function ffmpeg(args: readonly string[], input?: Buffer): Buffer {
  const r = spawnSync("ffmpeg", ["-v", "error", "-y", ...args], { ...(input === undefined ? {} : { input }), maxBuffer: 1 << 30 });
  if (r.status !== 0) throw new Error(`ffmpeg ${args.join(" ")}: ${r.stderr}`);
  return r.stdout;
}

/** Writes channels as an .m4a, and says what it measures. */
function write(file: string, channels: readonly Float32Array[]): string {
  const n = channels[0]!.length;
  const data = new Float32Array(n * channels.length);
  channels.forEach((x, c) => x.forEach((v, i) => (data[i * channels.length + c] = v)));
  ffmpeg(["-f", "f32le", "-ar", String(RATE), "-ac", String(channels.length), "-i", "pipe:0", "-c:a", "aac", "-b:a", "192k", file], Buffer.from(data.buffer));
  const { integrated, truePeak } = ebur128(file);
  return `${file.slice(file.lastIndexOf("/") + 1).padEnd(30)} ${(n / RATE).toFixed(2).padStart(6)} s  ${integrated.toFixed(1).padStart(6)} LUFS  ${truePeak.toFixed(1).padStart(6)} dBTP`;
}

/** A song from its strongest bars to where it goes round, in two channels, its pieces one after another. */
function songOf(name: string): readonly Float32Array[] {
  const song = SONGS[name as keyof typeof SONGS], file = readFileSync(join(import.meta.dirname, `songs/${name}.webm`));
  const parts = song.cuts.slice(song.strong, song.to).map(({ samples, webm: [at, size] }) => {
    const raw = ffmpeg(["-i", "pipe:0", "-f", "f32le", "-ar", String(RATE), "-ac", "2", "pipe:1"], file.subarray(at, at + size));
    return new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)).subarray(2 * PAD, 2 * (PAD + samples));
  });
  return [0, 1].map((c) => Float32Array.from(parts.flatMap((p) => Array.from({ length: p.length / 2 }, (_, i) => p[i * 2 + c]!))));
}

const flag = process.argv.indexOf("--out");
if (flag < 0 || process.argv[flag + 1] === undefined) throw new Error("--out <dir>: where the files go");
const out = resolve(process.argv[flag + 1]!);
mkdirSync(out, { recursive: true });

for (const [id, p] of process.argv.includes("--turns") ? [] : Object.entries({ ...SOUNDS, ...HAND })) {
  const takes: Float32Array[] = [];
  for (let v = 0; v < p.variants; v++) takes.push(await audio.render(id, v));
  const row = new Float32Array(takes.reduce((n, t) => n + t.length + Math.round(GAP * RATE), 0));
  let at = 0;
  for (const t of takes) {
    row.set(t, at);
    at += t.length + Math.round(GAP * RATE);
  }
  console.log(write(join(out, `${id}.m4a`), [row]));
}

const { client, other } = await loadClientWith<Turns>(readManifest("last-train"), join(import.meta.dirname, "listen-turns.tsx"));
const named = process.argv.indexOf("--song"), song = songOf(named < 0 ? "a-fight" : process.argv[named + 1]!);
const mixes = [{ as: "", music: 1, effects: 1 }, ...(process.argv.includes("--stems") ? [{ as: ".effects", music: 0, effects: 1 }, { as: ".music", music: 1, effects: 0 }] : [])];
const speed = process.argv.includes("--fast") ? "fast" : "normal";
for (const { as, ...volumes } of mixes)
  for (const t of await other.turns(client, OfflineAudioContext, song, { ...volumes, speed })) {
    console.log(write(join(out, `${t.name}${as}.m4a`), t.channels));
    if (as === "") for (const s of t.started) console.log(`    ${s.at.toFixed(3).padStart(7)} s  ${s.sound}${s.rate === 1 ? "" : ` at ${s.rate.toFixed(2)}`}${Math.abs(s.gain) < 0.05 ? "" : ` ${s.gain > 0 ? "+" : ""}${s.gain.toFixed(0)} dB`}`);
  }
