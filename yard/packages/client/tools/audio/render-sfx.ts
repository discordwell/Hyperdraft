// Renders the effect sounds offline (SPEC §8.7): each patch in patches.ts at
// 48 kHz mono, in its seeded variants, normalized in float before 16-bit PCM,
// into public/audio/sfx/<cue>.<variant>.wav, and once more as .flac where ffmpeg
// is on the machine; then rewrites
// public/audio/index.json, which the audio engine loads when it starts.
// Run by `pnpm client:sfx`, and before every dev server and build.
//
// Normalizing (audio.md section 3): a raw render can peak above full scale (a
// revolver read +4.8 dBFS), so each variant is scaled in float to the bus's
// sample peak (skin.audio.effectPeak, uiPeak) or to a momentary-loudness
// ceiling 12 dB under it, whichever is lower, then lowered by the patch's
// `level`. The ceiling keeps a 500 ms whistle from towering over a 30 ms click
// that peaks just as high.

import { spawnSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { OfflineAudioContext } from "node-web-audio-api";
import type { SoundId } from "../../src/audio/cues.ts";
import { busOf } from "../../src/audio/cues.ts";
import { skin } from "../../src/shared/theme/skin.ts";
import { encodeWav, measure, RATE } from "./loudness.ts";
import { PATCHES } from "./patches.ts";
import type { Patch } from "./patches.ts";
import { SFX_DIR, writeIndex } from "./paths.ts";
import { Synth, takeSeed } from "./synth.ts";

/** What sound is drawn in outside a browser, for a game's own audio tools: this package alone depends on it. */
export { OfflineAudioContext };

/** The momentary ceiling sits this far under the bus's sample peak. */
export const MOMENTARY_UNDER_PEAK = 12;
/** The last few ms fade to zero, so a cut tail never clicks. */
const FADE_MS = 4;

export function busPeak(id: SoundId): number {
  return busOf(id) === "ui" ? skin.audio.uiPeak : skin.audio.effectPeak;
}

/** Renders one variant and normalizes it in float. */
export async function renderVariant(id: SoundId, p: Patch, variant: number): Promise<Float32Array> {
  return renderPatch(id, p, variant, busPeak(id));
}

/**
 * Renders one variant of any game's patch, seeded by its id and variant, and normalizes it in float to its bus's peak
 * (`busPeakDb`) less the patch's level, or to the momentary ceiling under that, whichever is lower. A game's own audio
 * table renders its patches here (games/<id>/audio), so every game's effects are made and levelled one way.
 */
export async function renderPatch(id: string, p: Pick<Patch, "ms" | "level" | "draw">, variant: number, busPeakDb: number): Promise<Float32Array> {
  const ctx = new OfflineAudioContext(1, Math.ceil((RATE * p.ms) / 1000), RATE);
  p.draw(new Synth(ctx, takeSeed(id, variant)));
  const buf = await ctx.startRendering();
  const data = new Float32Array(buf.getChannelData(0));
  const fade = Math.round((RATE * FADE_MS) / 1000);
  for (let i = 0; i < fade; i++) data[data.length - 1 - i]! *= i / fade;
  const m = measure(data);
  if (!Number.isFinite(m.peak)) throw new Error(`${id}.${variant} rendered silence`);
  const peakDb = busPeakDb + p.level;
  const gainDb = Math.min(peakDb - m.peak, peakDb - MOMENTARY_UNDER_PEAK - m.momentary);
  const g = 10 ** (gainDb / 20);
  for (let i = 0; i < data.length; i++) data[i]! *= g;
  return data;
}

/** Every WAV of the folder as FLAC beside it, in one run of ffmpeg; without it there are none, and the page takes the WAVs. */
function flac(files: readonly string[]): boolean {
  for (const f of files) rmSync(join(SFX_DIR, `${f}.flac`), { force: true });
  const args = [...files.flatMap((f) => ["-i", `${f}.wav`]), ...files.flatMap((f, i) => ["-map", `${i}:a`, "-map_metadata", "-1", "-c:a", "flac", "-compression_level", "12", "-flags:a", "+bitexact", "-fflags", "+bitexact", `${f}.flac`])];
  const r = spawnSync("ffmpeg", ["-nostdin", "-v", "error", "-y", ...args], { cwd: SFX_DIR, encoding: "utf8" });
  if (r.status === 0) return true;
  for (const f of files) rmSync(join(SFX_DIR, `${f}.flac`), { force: true });
  return false;
}

async function main(): Promise<void> {
  mkdirSync(SFX_DIR, { recursive: true });
  const t0 = performance.now();
  const files: string[] = [];
  for (const [id, p] of Object.entries(PATCHES) as [SoundId, Patch][]) {
    for (let v = 0; v < p.variants; v++) {
      writeFileSync(join(SFX_DIR, `${id}.${v}.wav`), encodeWav(await renderVariant(id, p, v)));
      files.push(`${id}.${v}`);
    }
  }
  const light = flac(files);
  const index = writeIndex();
  console.log(`rendered ${Object.keys(PATCHES).length} cues, ${files.length} files${light ? ", and as FLAC" : " (no ffmpeg on this machine: no FLAC)"}, in ${Math.round(performance.now() - t0)} ms; ${Object.keys(index.beds).length} beds on disk`);
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
