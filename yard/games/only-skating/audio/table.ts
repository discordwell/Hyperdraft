// Only Skating's audio as the audio report reads it (tools/audio/report.ts): its own sounds (patches.ts). And every sound it has as the page draws and levels it (`SOUNDS`, `take`), for listen.ts to measure: these, and
// those with voices in them (client/sounds.ts).

import { OfflineAudioContext } from "../../../packages/client/tools/audio/render-sfx.ts";
import { RATE, levelTake } from "../../../packages/shell/src/audio/level.ts";
import { soundsFrom } from "../../../packages/shell/src/audio/shared.ts";
import type { AudioSound } from "../../../packages/shell/src/game.ts";
import type { AudioTable } from "../../../tools/audio/report.ts";
import { sharedTable } from "../../../tools/audio/shared.ts";
import { OWN_SOUNDS } from "../client/sounds.ts";
import { MIX } from "./mix.ts";
import { PATCHES } from "./patches.ts";

export const SOUNDS: Readonly<Record<string, AudioSound>> = { ...soundsFrom(PATCHES), ...OWN_SOUNDS };

/** Take `variant` of a sound, drawn and levelled as the page has it. */
export async function take(id: string, variant: number): Promise<Float32Array> {
  const s = SOUNDS[id]!, ctx = new OfflineAudioContext(1, Math.max(1, Math.ceil((RATE * s.ms) / 1000)), RATE);
  s.draw(ctx as unknown as BaseAudioContext, variant);
  const x = new Float32Array((await ctx.startRendering()).getChannelData(0));
  if (!levelTake(x, MIX.busPeak[s.bus] + s.level, MIX.momentaryUnderPeak)) throw new Error(`${id}.${variant} drew silence`);
  return x;
}

// Its songs are no bed of the report's: they come from no page that gives them away, and lie ready in the art run (songs.ts).
const base = sharedTable(import.meta.dirname, null);

export const audio: AudioTable = {
  ...base,
  sounds: Object.fromEntries(Object.entries(SOUNDS).map(([id, s]) => [id, { bus: s.bus, variants: s.variants, level: s.level }])),
  targets: { ...base.targets, busPeak: MIX.busPeak, momentaryUnderPeak: MIX.momentaryUnderPeak },
  render: take,
};
