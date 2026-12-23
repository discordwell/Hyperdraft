// Last Train's audio as the audio report reads it: its own sounds (patches.ts) beside the shell's nine, over its one track
// (tools/audio/shared.ts), and the player's own hand (hand.ts), which plays on the bus of the page's own sounds.

import { renderPatch } from "../../../packages/client/tools/audio/render-sfx.ts";
import type { AudioTable } from "../../../tools/audio/report.ts";
import { sharedTable } from "../../../tools/audio/shared.ts";
import type { HandSound } from "./hand.ts";
import { HAND, handBus } from "./hand.ts";
import { PATCHES } from "./patches.ts";
import { TRACK } from "./track.ts";

const table = sharedTable(import.meta.dirname, TRACK, PATCHES);

export const audio: AudioTable = {
  ...table,
  sounds: { ...table.sounds, ...Object.fromEntries(Object.entries(HAND).map(([id, p]) => [id, { bus: handBus(id), variants: p.variants, level: p.level }])) },
  render: (id, variant) => (id in HAND ? renderPatch(id, HAND[id as HandSound], variant, table.targets.busPeak[handBus(id)]!) : table.render(id, variant)),
};
