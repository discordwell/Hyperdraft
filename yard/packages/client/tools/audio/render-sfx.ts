// Renders the effect sounds offline (SPEC §8.7): each patch in patches.ts at
// 48 kHz mono, in its seeded variants, normalized in float before 16-bit PCM,
// into public/audio/sfx/<cue>.<variant>.wav; then rewrites
// public/audio/index.json, which the audio engine loads when it starts.
// Run by `pnpm client:sfx`, and before every dev server and build.
//
// Normalizing (audio.md section 3): a raw render can peak above full scale (a
// revolver read +4.8 dBFS), so each variant is scaled in float to the bus's
// sample peak (skin.audio.effectPeak, uiPeak) or to a momentary-loudness
// ceiling 12 dB under it, whichever is lower, then lowered by the patch's
// `level`. The ceiling keeps a 500 ms whistle from towering over a 30 ms click
// that peaks just as high.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { OfflineAudioContext } from "node-web-audio-api";
import type { SoundId } from "../../src/audio/cues.ts";
import { busOf } from "../../src/audio/cues.ts";
import { skin } from "../../src/shared/theme/skin.ts";
import { encodeWav, measure, RATE } from "./loudness.ts";
import { PATCHES } from "./patches.ts";
import type { Patch } from "./patches.ts";
import { SFX_DIR, writeIndex } from "./paths.ts";
import { hashString, Synth } from "./synth.ts";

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
  p.draw(new Synth(ctx, hashString(id) + variant * 7919));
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

async function main(): Promise<void> {
  mkdirSync(SFX_DIR, { recursive: true });
  const t0 = performance.now();
  let files = 0;
  for (const [id, p] of Object.entries(PATCHES) as [SoundId, Patch][]) {
    for (let v = 0; v < p.variants; v++) {
      writeFileSync(join(SFX_DIR, `${id}.${v}.wav`), encodeWav(await renderVariant(id, p, v)));
      files++;
    }
  }
  const index = writeIndex();
  console.log(`rendered ${Object.keys(PATCHES).length} cues, ${files} files, in ${Math.round(performance.now() - t0)} ms; ${Object.keys(index.beds).length} beds on disk`);
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
