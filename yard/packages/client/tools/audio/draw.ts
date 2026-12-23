// This game's sounds drawn outside a browser, as its page draws them (src/audio/takes.ts): what the audio report, the
// tests and listen.ts measure.

import { MIX } from "../../src/audio/mix.ts";
import { PATCHES } from "../../src/audio/patches.ts";
import type { SoundId } from "../../src/audio/patches.ts";
import { drawTake } from "../../src/audio/takes.ts";
import type { Offline } from "../../src/audio/takes.ts";
import { OfflineAudioContext } from "./render-sfx.ts";

export { MIX, PATCHES };
export type { SoundId };

export const offline: Offline = (channels, length, rate) => new OfflineAudioContext(channels, length, rate) as unknown as globalThis.OfflineAudioContext;

/** The samples of one take, levelled. */
export async function take(id: SoundId, variant: number): Promise<Float32Array> {
  const b = await drawTake(offline, id, PATCHES[id], variant);
  if (b === null) throw new Error(`${id}.${variant} drew silence`);
  return new Float32Array(b.getChannelData(0));
}
