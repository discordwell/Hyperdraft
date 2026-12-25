// Writes a whole fight as the page plays it (turns-page.tsx), the music and the sounds together and each alone, and what sounded when. From
// yard/: node games/santa/audio/turns.ts OUT [seconds] [thinks ms] [seed]

import { spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { OfflineAudioContext } from "../../../packages/client/tools/audio/render-sfx.ts";
import { loadClientWith } from "../../../packages/shell/node/load.ts";

type Fight = { readonly channels: readonly Float32Array[]; readonly said: readonly { readonly at: number; readonly what: string }[] };
type Page = { fight(client: unknown, ctx: unknown, o: { readonly seconds: number; readonly music: number; readonly effects: number; readonly thinks: number; readonly seed: number }): Promise<Fight> };

const [, , out = "/tmp/santa-turns", seconds = "50", thinks = "700", seed = "3"] = process.argv, dir = resolve(out);
mkdirSync(dir, { recursive: true });
const { client, other } = await loadClientWith<Page>(readManifest("santa"), join(import.meta.dirname, "turns-page.tsx"));
for (const [name, music, effects] of [["whole", 1, 1], ["music", 1, 0], ["sounds", 0, 1]] as const) {
  const { channels, said } = await other.fight(client, OfflineAudioContext, { seconds: Number(seconds), music, effects, thinks: Number(thinks), seed: Number(seed) });
  const data = new Float32Array(channels[0]!.length * 2), file = join(dir, `turns-${name}.wav`);
  channels.forEach((x, c) => x.forEach((v, i) => (data[i * 2 + c] = v)));
  spawnSync("ffmpeg", ["-nostdin", "-v", "error", "-y", "-f", "f32le", "-ar", "48000", "-ac", "2", "-i", "pipe:0", file], { input: Buffer.from(data.buffer), maxBuffer: 1 << 30 });
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", "ebur128=peak=true:framelog=quiet", "-f", "null", "-"], { encoding: "utf8" }).stderr, last = r.slice(r.lastIndexOf("Summary:"));
  console.log(`${name.padEnd(7)} ${/I:\s+(-?[\d.]+) LUFS/.exec(last)?.[1]} LUFS, peak ${/Peak:\s+(-?[\d.]+)/.exec(last)?.[1]} dBTP`);
  if (name === "whole") for (const s of [...said].sort((a, b) => a.at - b.at)) console.log(`  ${s.at.toFixed(2).padStart(6)}  ${s.what}`);
}
process.exit(0);
