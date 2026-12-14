// Delve's audio as the audio report reads it (tools/audio/report.ts, DESIGN 7.6; L47): the cue table (cues.ts), the
// patches (patches.ts) rendered by the shared renderer, the beds (beds.ts) built by build.ts, and the shared skin's
// audio targets, the same mix every game is held to.
//
// The beds are built here and not committed: build.ts downloads each into cache/ and encodes it into built/, both
// ignored by git, so the report reads a bed's hash and loudness only in a checkout where build.ts has run.

import { basename, join } from "node:path";
import { skin } from "../../../packages/client/src/shared/theme/skin.ts";
import { MOMENTARY_UNDER_PEAK, renderPatch } from "../../../packages/client/tools/audio/render-sfx.ts";
import type { AudioTable, Bed } from "../../../tools/audio/report.ts";
import { BEDS } from "./beds.ts";
import type { Bus, DelveSound } from "./cues.ts";
import { CUES, busOf } from "./cues.ts";
import { PATCHES } from "./patches.ts";

/** Where build.ts encodes the beds, and where it keeps their downloads. */
export const BED_DIR = join(import.meta.dirname, "built");
export const SOURCE_DIR = join(import.meta.dirname, "cache");

/** A download's file name in the cache: the bed's id and the file's own name. */
export const sourceFile = (b: Pick<Bed, "id" | "source">): string => `${b.id}--${decodeURIComponent(basename(b.source))}`;

const PEAK: Readonly<Record<Bus, number>> = { effects: skin.audio.effectPeak, ui: skin.audio.uiPeak };

export const audio: AudioTable = {
  cues: CUES,
  sounds: Object.fromEntries((Object.keys(PATCHES) as DelveSound[]).map((id) => [id, { bus: busOf(id), variants: PATCHES[id].variants, level: PATCHES[id].level }])),
  beds: BEDS,
  targets: {
    busPeak: PEAK,
    momentaryUnderPeak: MOMENTARY_UNDER_PEAK,
    bedLufs: { music: skin.audio.musicLufs, ambience: skin.audio.ambienceLufs },
    truePeak: skin.audio.truePeak,
  },
  render: (id, variant) => renderPatch(id, PATCHES[id as DelveSound], variant, PEAK[busOf(id as DelveSound)]),
  bedDir: BED_DIR,
  sourceDir: SOURCE_DIR,
  sourceFile,
  // The beds' build where the report reads them and none is built (asks G5-bed-build; harness HV-a, 3de26368e): from the
  // downloads kept in cache/, else downloading them against their pinned hashes.
  bedBuild: { offline: ["node", "games/delve/audio/build.ts", "--offline"], online: ["node", "games/delve/audio/build.ts"] },
};
