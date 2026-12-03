// Renders effect sounds offline (SPEC §8.7): each patch at 48 kHz mono, three
// seeded variants, normalized in float to the effect peak before 16-bit PCM,
// into public/audio/sfx/<cue>.<variant>.wav, and lists what it rendered in
// public/audio/sfx/index.json, which the audio engine loads when it starts.
// Run by `pnpm client:sfx`, and before every dev server and build.
//
// Owner: audio. The skeleton renders two patches to prove the pipeline; the
// audio area adds the rest of §8.7's table to PATCHES.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { OfflineAudioContext } from "node-web-audio-api";
import type { SoundId } from "../src/audio/cues.ts";
import { skin } from "../src/shared/theme/skin-a.ts";

const RATE = 48_000;
const VARIANTS = 3;

/** A patch draws one variant into an offline context; `seed` varies it. */
type Patch = { readonly ms: number; readonly draw: (ctx: OfflineAudioContext, seed: number) => void };

function noiseBuffer(ctx: OfflineAudioContext, seconds: number, seed: number): AudioBuffer {
  const buf = ctx.createBuffer(1, Math.ceil(RATE * seconds), RATE);
  const d = buf.getChannelData(0);
  let x = (seed * 2654435761) >>> 0 || 1;
  for (let i = 0; i < d.length; i++) {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    d[i] = ((x >>> 0) / 4294967296) * 2 - 1;
  }
  return buf;
}

const PATCHES: Partial<Record<SoundId, Patch>> = {
  // A dull 90 Hz bump.
  "ui.thud": {
    ms: 160,
    draw: (ctx, seed) => {
      const o = ctx.createOscillator();
      o.frequency.value = 90 + seed * 3;
      const g = ctx.createGain();
      g.gain.setValueAtTime(1, 0);
      g.gain.exponentialRampToValueAtTime(0.001, 0.15);
      o.connect(g).connect(ctx.destination);
      o.start(0);
      o.stop(0.16);
    },
  },
  // 60 ms dry snap: a filtered click and a 1.2 kHz tick.
  "card.play": {
    ms: 80,
    draw: (ctx, seed) => {
      const n = ctx.createBufferSource();
      n.buffer = noiseBuffer(ctx, 0.036, seed + 1);
      const f = ctx.createBiquadFilter();
      f.type = "bandpass";
      f.frequency.value = 2400;
      const g = ctx.createGain();
      g.gain.setValueAtTime(1, 0);
      g.gain.exponentialRampToValueAtTime(0.001, 0.036);
      n.connect(f).connect(g).connect(ctx.destination);
      n.start(0);
      const o = ctx.createOscillator();
      o.frequency.value = 1200;
      const og = ctx.createGain();
      og.gain.setValueAtTime(0.4, 0);
      og.gain.exponentialRampToValueAtTime(0.001, 0.06);
      o.connect(og).connect(ctx.destination);
      o.start(0);
      o.stop(0.06);
    },
  },
};

function wav(samples: Float32Array): Buffer {
  const out = Buffer.alloc(44 + samples.length * 2);
  out.write("RIFF", 0);
  out.writeUInt32LE(36 + samples.length * 2, 4);
  out.write("WAVEfmt ", 8);
  out.writeUInt32LE(16, 16);
  out.writeUInt16LE(1, 20);
  out.writeUInt16LE(1, 22);
  out.writeUInt32LE(RATE, 24);
  out.writeUInt32LE(RATE * 2, 28);
  out.writeUInt16LE(2, 32);
  out.writeUInt16LE(16, 34);
  out.write("data", 36);
  out.writeUInt32LE(samples.length * 2, 40);
  for (let i = 0; i < samples.length; i++) out.writeInt16LE(Math.round(Math.max(-1, Math.min(1, samples[i]!)) * 32767), 44 + i * 2);
  return out;
}

const here = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(here, "../public/audio/sfx");
mkdirSync(outDir, { recursive: true });
const peak = 10 ** (skin.audio.effectPeak / 20);
const rendered: Record<string, number> = {};
for (const [id, patch] of Object.entries(PATCHES)) {
  for (let v = 0; v < VARIANTS; v++) {
    const ctx = new OfflineAudioContext(1, Math.ceil((RATE * patch.ms) / 1000), RATE);
    patch.draw(ctx, v);
    const buf = await ctx.startRendering();
    const data = new Float32Array(buf.getChannelData(0));
    // Normalize in float before 16-bit PCM: a raw render can peak above full scale (audio.md).
    let max = 0;
    for (const s of data) max = Math.max(max, Math.abs(s));
    if (max > 0) for (let i = 0; i < data.length; i++) data[i] = (data[i]! / max) * peak;
    writeFileSync(join(outDir, `${id}.${v}.wav`), wav(data));
  }
  rendered[id] = VARIANTS;
}

writeFileSync(join(outDir, "index.json"), `${JSON.stringify(rendered, null, 1)}\n`);
console.log(`rendered ${Object.keys(rendered).length} cues x ${VARIANTS} variants to ${outDir}`);
