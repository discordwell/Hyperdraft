// Four Dollars' audio, as the audio report reads it (tools/audio/report.ts, DESIGN 7.6). The game's sound lives in its
// client (packages/client/src/audio: the cue table cues.ts, the patches its page draws, the levels in mix.ts, the beds'
// manifest manifest.gen.ts; the beds' targets in the skin); this table points the report at them and changes none.
// Its cues are functions of each event's values, typed over the patches' ids, so every cue is "picked" or "silent".

import { basename } from "node:path";
import type { AudioTable } from "../../../tools/audio/report.ts";
import type { SoundId } from "../../../packages/client/src/audio/cues.ts";
import { busOf, soundCues } from "../../../packages/client/src/audio/cues.ts";
import { AUDIO_MANIFEST } from "../../../packages/client/src/audio/manifest.gen.ts";
import { skin } from "../../../packages/client/src/shared/theme/skin.ts";
import { MIX, PATCHES, take } from "../../../packages/client/tools/audio/draw.ts";
import { CACHE_DIR, MUSIC_DIR } from "../../../packages/client/tools/audio/paths.ts";

/** A shot is drawn over the bus's peak, and nothing over a shot. */
const TOP = Math.max(...Object.values(PATCHES).map((p) => p.level));

export const audio: AudioTable = {
  cues: Object.fromEntries(Object.entries(soundCues).map(([kind, pick]) => [kind, pick === "silent" ? "silent" : "picked"])),
  sounds: Object.fromEntries(Object.entries(PATCHES).map(([id, p]) => [id, { bus: busOf(id as SoundId), variants: p.variants, level: p.level - TOP }])),
  beds: AUDIO_MANIFEST.map((f) => ({ id: f.id, file: f.file, title: f.title, author: f.author, licence: f.licence, evidence: f.evidence, source: f.source, sha256: f.sha256, bus: f.bus, seconds: f.seconds })),
  targets: {
    busPeak: { effects: MIX.peak + TOP, ui: MIX.peak + TOP },
    momentaryUnderPeak: MIX.underPeak,
    // Paper and cloth swell; what is struck is there at once (packages/client/test/audio/files.test.ts).
    leadMs: 22,
    bedLufs: { music: skin.audio.musicLufs, ambience: skin.audio.ambienceLufs },
    truePeak: skin.audio.truePeak,
  },
  render: (id, variant) => take(id as SoundId, variant),
  bedDir: MUSIC_DIR,
  sourceDir: CACHE_DIR,
  // music.ts keeps each download as `<id>--<the URL's last part>`.
  sourceFile: (b) => `${b.id}--${decodeURIComponent(basename(b.source))}`,
};
