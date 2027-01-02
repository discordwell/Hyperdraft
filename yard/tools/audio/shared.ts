// The audio table of a game that plays the shell's nine sounds over one track (packages/shell/src/audio/shared.ts), as
// the audio report reads it (report.ts): `yard/games/<id>/audio/table.ts` is one line,
//
//   export const audio = sharedTable(import.meta.dirname, TRACK);
//
// A game with sounds of its own beside the nine hands their patches in as well (`own`).
//
// The track is downloaded into the first game's own cache, where it already is on a machine that built that game, and
// built into the game's `audio/built/`. Both are ignored by git (yard/.gitignore).

import { basename, dirname, join } from "node:path";
import type { GameEvent } from "../../packages/core/src/index.ts";
import { skin } from "../../packages/client/src/shared/theme/skin.ts";
import { TRACKS } from "../../packages/client/tools/audio/music.ts";
import { CACHE_DIR } from "../../packages/client/tools/audio/paths.ts";
import { MOMENTARY_UNDER_PEAK, renderPatch } from "../../packages/client/tools/audio/render-sfx.ts";
import type { Patch } from "../../packages/shell/src/audio/patches.ts";
import { SHARED_PATCHES } from "../../packages/shell/src/audio/patches.ts";
import type { PinnedBed } from "./build.ts";
import { bedBuildOf, sourceFileOf } from "./build.ts";
import type { AudioTable } from "./report.ts";
import type { TrackId } from "./tracks.ts";
import { trackOf } from "./tracks.ts";

/**
 * What the shared sound makes of each of the engine's events: "picked", heard by its own values or by the beat that shows
 * it; "silent", a choice. A kind the engine adds fails the typecheck here until one is chosen.
 */
const CUES: Readonly<Record<GameEvent["e"], "picked" | "silent">> = {
  cardMoved: "picked",
  hit: "picked",
  hp: "picked",
  block: "picked",
  status: "picked",
  mech: "picked",
  defeated: "picked",
  encounterEnded: "picked",
  runEnded: "picked",
  // Nine sounds: these pass without one.
  shuffled: "silent",
  cardGained: "silent",
  cardRemoved: "silent",
  cardUpgraded: "silent",
  handFull: "silent",
  arrived: "silent",
  stoodUp: "silent",
  keptOut: "silent",
  moved: "silent",
  favor: "silent",
  answered: "silent",
  waveIn: "silent",
  encounterStarted: "silent",
  turnStarted: "silent",
  intent: "silent",
  triggered: "silent",
  energy: "silent",
  drunk: "silent",
  spendLimit: "silent",
  gold: "silent",
  flag: "silent",
  relic: "silent",
  piece: "silent",
  pieceRefused: "silent",
  day: "silent",
  told: "silent",
  actStarted: "silent",
  actEnded: "silent",
  ending: "silent",
  paired: "silent",
  marked: "silent",
  spent: "silent",
  countsTwice: "silent",
  sleepsOn: "silent",
  pinned: "silent",
  pinPaid: "silent",
  hunch: "silent",
  floor: "silent",
  matched: "silent",
  late: "silent",
  placed: "silent",
  unplaced: "silent",
  symbolsLost: "silent",
  held: "silent",
  stepFilled: "silent",
  rewritten: "silent",
  beatOpened: "silent",
  stepWorked: "silent",
  meter: "silent",
  meterFull: "silent",
  leadArrived: "silent",
  leadGone: "silent",
  relicWorn: "silent",
};

/** The sample peak the loudest sound of each bus is drawn at, dBFS. */
const PEAK = { effects: -10, ui: -16 } as const;

/** The first game's track `id` as a bed the shared build makes. */
function trackBed(id: TrackId): PinnedBed {
  const f = trackOf(id);
  const t = TRACKS[id];
  return { id, file: id, title: f.title, author: f.author, licence: "CC0", evidence: f.evidence, source: f.source, sha256: t.sha256, bus: t.bus, seconds: f.seconds, page: t.source, cut: t.cut, channels: t.channels };
}

/** The table of the game whose audio folder is `dir` (`yard/games/<id>/audio`), over its one track, or none of these (null); `own`: the sounds it has beside the nine. */
export function sharedTable(dir: string, track: TrackId | null, own: Readonly<Record<string, Patch>> = {}): AudioTable {
  const patches: Readonly<Record<string, Patch>> = { ...SHARED_PATCHES, ...own };
  return {
    cues: CUES,
    sounds: Object.fromEntries(Object.entries(patches).map(([id, p]) => [id, { bus: "effects", variants: p.variants, level: p.level }])),
    beds: track === null ? [] : [trackBed(track)],
    targets: {
      busPeak: PEAK,
      momentaryUnderPeak: MOMENTARY_UNDER_PEAK,
      bedLufs: { music: skin.audio.musicLufs, ambience: skin.audio.ambienceLufs },
      truePeak: skin.audio.truePeak,
    },
    render: (id, variant) => renderPatch(id, patches[id]!, variant, PEAK.effects),
    bedDir: join(dir, "built"),
    sourceDir: CACHE_DIR,
    sourceFile: sourceFileOf,
    bedBuild: bedBuildOf(basename(dirname(dir))),
  };
}
