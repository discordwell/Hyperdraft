// Draws an effect sound offline (SPEC §8.7): a patch at 48 kHz mono, in its seeded variants, normalized in float. The
// other games' audio tables draw theirs here; this game's own are drawn as its page draws them (draw.ts).
//
// Normalizing (audio.md section 3): a raw render can peak above full scale (a revolver read +4.8 dBFS), so each variant is
// scaled in float to its bus's sample peak or to a momentary-loudness ceiling 12 dB under it, whichever is lower, then
// lowered by the patch's `level`. The ceiling keeps a 500 ms whistle from towering over a 30 ms click that peaks as high.

import { OfflineAudioContext } from "node-web-audio-api";
import { measure, RATE } from "./loudness.ts";
import type { Patch } from "./patches.ts";
import { Synth, takeSeed } from "./synth.ts";

/** What sound is drawn in outside a browser, for a game's own audio tools: this package alone depends on it. */
export { OfflineAudioContext };

/** The momentary ceiling sits this far under the bus's sample peak. */
export const MOMENTARY_UNDER_PEAK = 12;
/** The last few ms fade to zero, so a cut tail never clicks. */
const FADE_MS = 4;

/** What the sounds of patches.ts are drawn at: an interface's 6 dB under the rest. */
const busPeak = (id: string): number => (id.startsWith("ui.") ? -16 : -10);

/** Renders one variant and normalizes it in float. */
export async function renderVariant(id: string, p: Pick<Patch, "ms" | "level" | "draw">, variant: number): Promise<Float32Array> {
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
