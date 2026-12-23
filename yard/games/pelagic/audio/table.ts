// Pelagic's audio as the audio report and the site's build read it (tools/audio/report.ts, tools/audio/site-beds.ts): the
// cues (cues.ts), the patches (patches.ts) and the beds (beds.ts), played from their scores by build.ts into built/, which
// git ignores. Nothing is downloaded: every sound and every bed is made here, so none has a source to pin or to credit,
// and the report, whose beds are all taken from somewhere, says so of each.

import { join } from "node:path";
import { renderPatch } from "../../../packages/client/tools/audio/render-sfx.ts";
import type { AudioTable } from "../../../tools/audio/report.ts";
import { BEDS } from "./beds.ts";
import type { PelagicSound } from "./cues.ts";
import { CUES, SOUNDS, busOf } from "./cues.ts";
import { MIX } from "./mix.ts";
import { PATCHES } from "./patches.ts";

/** Who made the beds, as the credits test reads it: made here, so no line of the credits names them. */
export const MADE_HERE = "made here";

export const audio: AudioTable = {
  cues: CUES,
  sounds: Object.fromEntries(SOUNDS.map((id) => [id, { bus: busOf(id), variants: PATCHES[id].variants, level: PATCHES[id].level }])),
  // Each loudness a bed is built to is a bus of its own to the report: a boss stands a little over the water, a den well under it.
  beds: BEDS.map((b) => ({ id: b.id, file: b.id, title: b.id, author: MADE_HERE, licence: MADE_HERE, evidence: "", source: "", sha256: "", bus: `at${b.lufs}`, seconds: b.seconds })),
  targets: { busPeak: MIX.busPeak, momentaryUnderPeak: MIX.momentaryUnderPeak, bedLufs: Object.fromEntries(BEDS.map((b) => [`at${b.lufs}`, b.lufs])), truePeak: -1 },
  render: (id, variant) => renderPatch(id, PATCHES[id as PelagicSound], variant, MIX.busPeak[busOf(id as PelagicSound)]),
  bedDir: join(import.meta.dirname, "built"),
  sourceDir: null,
  sourceFile: (b) => b.id,
  bedBuild: { offline: ["node", "games/pelagic/audio/build.ts"], online: ["node", "games/pelagic/audio/build.ts"] },
};
