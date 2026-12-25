// Writes the music out, for nobody hears a piece by reading it: whole turns of a fight with the limit going down and coming back, and
// each page's music, as the page plays them, as a WAV with a picture of its spectrum, how loud it is, and over time. From yard/:
//
//   node games/santa/audio/music.ts OUT [only,only]        node games/santa/audio/music.ts --read fight 24
//
// `--read` writes the notes of a page's music bar by bar.

import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { OfflineAudioContext } from "../../../packages/client/tools/audio/render-sfx.ts";
import { Band, type Piece } from "../client/music/band.ts";
import { BOSS, DAWN, DESK, FIGHT, HOME, HUT, MACHINE, ROOFS, STABLE, TITLE, tonight } from "../client/music/pieces.ts";

const RATE = 48_000;
type Night = typeof tonight;
/** What happens and when, s: what stands from then on, and whether the music begins anew with it. */
type Deed = readonly [at: number, is: Partial<Night>, anew?: true];
const START: Night = { ...tonight };
/** Three turns and the reset, as one who plays quickly has them; then a present on the dry turn. */
const TURNS: readonly Deed[] = [
  [0, { lights: 10, turn: 1 }], [7, { lights: 9 }], [10, { lights: 7 }], [13, { lights: 5 }], [15, { foes: true }],
  [18, { foes: false, turn: 2 }], [22, { lights: 4 }], [25, { lights: 2 }], [28, { foes: true }],
  [31, { foes: false, turn: 3 }], [34, { lights: 0 }], [42, { foes: true }], [45.3, { foes: false, turn: 1, lights: 10 }, true],
  [56, { lights: 6 }], [60, { lights: 1 }], [64, { foes: true }], [67, { foes: false, turn: 2 }], [69, { lights: 0 }], [73, { lights: 10, wide: true }, true], [92, { lights: 8 }],
];
const SCENES: Readonly<Record<string, { readonly piece: Piece; readonly seconds: number; readonly deeds?: readonly Deed[] }>> = {
  title: { piece: TITLE, seconds: 48, deeds: [[12, { dark: 1 }], [23, { dark: 2 }], [34, { dark: 3 }]] },
  fight: { piece: FIGHT, seconds: 104, deeds: TURNS },
  full: { piece: FIGHT, seconds: 40, deeds: Array.from({ length: 10 }, (_, i): Deed => [i * 5, {}]) },
  dry: { piece: FIGHT, seconds: 24, deeds: [[0, { lights: 0, turn: 3 }]] },
  thinks: { piece: FIGHT, seconds: 110, deeds: [[0, { lights: 10 }]] },
  boss: { piece: BOSS, seconds: 104, deeds: TURNS },
  roofs: { piece: ROOFS, seconds: 60 },
  desk: { piece: DESK, seconds: 24 },
  machine: { piece: MACHINE, seconds: 56 },
  hut: { piece: HUT, seconds: 34 },
  stable: { piece: STABLE, seconds: 32 },
  dawn: { piece: DAWN, seconds: 26 },
  home: { piece: HOME, seconds: 30 },
};
/** The voices alone, to see which covers which. */
const solo = process.argv.includes("--solo") ? process.argv[process.argv.indexOf("--solo") + 1]! : null;

function wav(sides: readonly Float32Array[]): Buffer {
  const n = sides[0]!.length, b = Buffer.alloc(44 + n * 4);
  b.write("RIFF", 0); b.writeUInt32LE(36 + n * 4, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22);
  b.writeUInt32LE(RATE, 24); b.writeUInt32LE(RATE * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) for (let c = 0; c < 2; c++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, sides[c]![i]!)) * 32_767), 44 + i * 4 + c * 2);
  return b;
}
async function drawn(name: string): Promise<{ sides: Float32Array[]; took: number }> {
  const { piece, seconds, deeds = [] } = SCENES[name]!, ctx = new OfflineAudioContext(2, seconds * RATE, RATE) as unknown as BaseAudioContext, from = performance.now();
  Object.assign(tonight, START, deeds[0]?.[0] === 0 ? deeds[0][1] : {});
  const heard: Piece = solo === null ? piece : { ...piece, bar: (w) => piece.bar(w).filter((n) => n.on === solo) };
  const band = new Band(ctx, ctx.destination, 0, heard);
  for (const [at, is, anew] of deeds) {
    if (at === 0) continue;
    band.lay(at + 1.7);
    Object.assign(tonight, is);
    if (anew) band.anew(at);
    else band.changed(at);
  }
  band.lay(seconds);
  const took = performance.now() - from, all = await (ctx as unknown as OfflineAudioContext).startRendering();
  return { sides: [0, 1].map((c) => all.getChannelData(c)), took };
}

const [, , out = "/tmp/santa-music", only = ""] = process.argv;
if (out === "--read") {
  const { piece } = SCENES[only]!;
  for (let bar = 0; bar < Number(process.argv[4] ?? 8); bar++) console.log(`${String(bar).padStart(3)}  ${[...piece.bar({ bar, round: 0, since: 0 })].sort((a, b) => a.at - b.at).map((n) => `${n.on}:${n.key}@${n.at.toFixed(2)}`).join(" ")}`);
} else {
  mkdirSync(out, { recursive: true });
  console.log("page       laid ms   LUFS  range   peak  loudness every 3 s, dB");
  for (const name of Object.keys(SCENES)) {
    if (only !== "" && !only.startsWith("--") && !only.split(",").includes(name)) continue;
    const { sides, took } = await drawn(name), as = solo === null ? name : `${name}.${solo}`, path = join(out, `${as}.wav`);
    writeFileSync(path, wav(sides));
    const said = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", path, "-af", "ebur128=peak=true:framelog=quiet", "-f", "null", "-"], { encoding: "utf8" }).stderr, last = said.slice(said.lastIndexOf("Summary:"));
    const num = (re: RegExp): string => Number(re.exec(last)?.[1] ?? NaN).toFixed(1).padStart(6), over: number[] = [];
    for (let i = 0; i < sides[0]!.length; i += 3 * RATE) { let s = 0; const to = Math.min(sides[0]!.length, i + 3 * RATE); for (let k = i; k < to; k++) s += sides[0]![k]! ** 2 + sides[1]![k]! ** 2; over.push(Math.round(10 * Math.log10(s / 2 / (to - i) + 1e-12))); }
    console.log(`${as.padEnd(10)} ${took.toFixed(0).padStart(7)} ${num(/I:\s+(-?[\d.]+) LUFS/)} ${num(/LRA:\s+(-?[\d.]+)/)} ${num(/Peak:\s+(-?[\d.]+)/)}  ${over.join(" ")}`);
    spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", path, "-lavfi", "showspectrumpic=s=1800x500:legend=0:scale=log:fscale=log:start=40:stop=10000:drange=85", join(out, `${as}.png`)]);
  }
}
