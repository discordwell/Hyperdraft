// Four Dollars' audio, as the audio report reads it (tools/audio/report.ts, DESIGN 7.6). The game's sound lives in its
// client (packages/client: the cue table src/audio/cues.ts, the patches and the synth in tools/audio, the beds'
// manifest src/audio/manifest.gen.ts, the targets in the skin); this table points the report at them and changes none.
// Its cues are functions of each event's values, typed over the patches' ids, so every cue is "picked" or "silent".

import { basename } from "node:path";
import type { AudioTable } from "../../../tools/audio/report.ts";
import type { SoundId } from "../../../packages/client/src/audio/cues.ts";
import { busOf, soundCues } from "../../../packages/client/src/audio/cues.ts";
import { AUDIO_MANIFEST } from "../../../packages/client/src/audio/manifest.gen.ts";
import { skin } from "../../../packages/client/src/shared/theme/skin.ts";
import { PATCHES } from "../../../packages/client/tools/audio/patches.ts";
import { CACHE_DIR, MUSIC_DIR } from "../../../packages/client/tools/audio/paths.ts";
import { MOMENTARY_UNDER_PEAK, renderVariant } from "../../../packages/client/tools/audio/render-sfx.ts";

export const audio: AudioTable = {
  cues: Object.fromEntries(Object.entries(soundCues).map(([kind, pick]) => [kind, pick === "silent" ? "silent" : "picked"])),
  sounds: Object.fromEntries(Object.entries(PATCHES).map(([id, p]) => [id, { bus: busOf(id as SoundId), variants: p.variants, level: p.level }])),
  beds: AUDIO_MANIFEST.map((f) => ({ id: f.id, file: f.file, title: f.title, author: f.author, licence: f.licence, evidence: f.evidence, source: f.source, sha256: f.sha256, bus: f.bus, seconds: f.seconds })),
  targets: {
    busPeak: { effects: skin.audio.effectPeak, ui: skin.audio.uiPeak },
    momentaryUnderPeak: MOMENTARY_UNDER_PEAK,
    bedLufs: { music: skin.audio.musicLufs, ambience: skin.audio.ambienceLufs },
    truePeak: skin.audio.truePeak,
  },
  render: (id, variant) => renderVariant(id as SoundId, PATCHES[id as SoundId], variant),
  bedDir: MUSIC_DIR,
  sourceDir: CACHE_DIR,
  // music.ts keeps each download as `<id>--<the URL's last part>`.
  sourceFile: (b) => `${b.id}--${decodeURIComponent(basename(b.source))}`,
};
