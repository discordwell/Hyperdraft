// Beast's audio as the audio report reads it (tools/audio/report.ts, DESIGN 7.6; L47): the cue table (cues.ts), the
// patches (patches.ts) rendered by the shared renderer, the beds (beds.ts) built by tools/audio/build.ts, and the
// shared skin's audio targets, the same mix every game is held to.
//
// The beds are built here and not committed: the build downloads each into cache/ and encodes it into built/, both
// ignored by git; the report runs `bedBuild` first where they are not built.

import { join } from "node:path";
import { skin } from "../../../packages/client/src/shared/theme/skin.ts";
import { MOMENTARY_UNDER_PEAK, renderPatch } from "../../../packages/client/tools/audio/render-sfx.ts";
import type { PinnedBed } from "../../../tools/audio/build.ts";
import { bedBuildOf, sourceFileOf } from "../../../tools/audio/build.ts";
import type { AudioTable } from "../../../tools/audio/report.ts";
import { BEDS } from "./beds.ts";
import type { BeastSound, Bus } from "./cues.ts";
import { CUES, busOf } from "./cues.ts";
import { PATCHES } from "./patches.ts";

/** The sample peak its loudest sound of each bus is drawn at, dBFS. */
export const PEAK: Readonly<Record<Bus, number>> = { effects: -10, ui: -16 };

export const audio: AudioTable = {
  cues: CUES,
  sounds: Object.fromEntries((Object.keys(PATCHES) as BeastSound[]).map((id) => [id, { bus: busOf(id), variants: PATCHES[id].variants, level: PATCHES[id].level }])),
  beds: BEDS satisfies readonly PinnedBed[],
  targets: {
    busPeak: PEAK,
    momentaryUnderPeak: MOMENTARY_UNDER_PEAK,
    bedLufs: { music: skin.audio.musicLufs, ambience: skin.audio.ambienceLufs },
    truePeak: skin.audio.truePeak,
  },
  render: (id, variant) => renderPatch(id, PATCHES[id as BeastSound], variant, PEAK[busOf(id as BeastSound)]),
  bedDir: join(import.meta.dirname, "built"),
  sourceDir: join(import.meta.dirname, "cache"),
  sourceFile: sourceFileOf,
  // The beds' build where the report reads them and none is built: from the downloads kept in cache/, else downloading
  // them against their pinned hashes.
  bedBuild: bedBuildOf("beast"),
};
