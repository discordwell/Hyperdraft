// Last Train's audio as the audio report reads it: its own sounds (sounds.ts) beside the shell's nine, over its one track
// (tools/audio/shared.ts), the player's own hand (hand.ts), which plays on the bus of the page's own sounds, and the music
// made here (score.ts, build.ts), of which each piece is a bus of its own: each has its own loudness.

import { renderPatch } from "../../../packages/client/tools/audio/render-sfx.ts";
import type { AudioTable } from "../../../tools/audio/report.ts";
import { sharedTable } from "../../../tools/audio/shared.ts";
import { OPENS, SCORES, WON, secondsOf } from "./score-list.ts";
import type { HandSound } from "./hand.ts";
import { HAND, handBus } from "./hand.ts";
import { SOUNDS } from "./sounds.ts";
import { TRACK } from "./track.ts";

const table = sharedTable(import.meta.dirname, TRACK, SOUNDS);

/** The table of the track alone, as the shared build makes it (build.ts); and where all that is built goes. */
export const track = table;
export const BUILT = table.bedDir!;

/** Who made the pieces, as the credits test reads it: made here, so no line of the credits names them. */
export const MADE_HERE = "made here";
const pieces = [...[WON, OPENS].map(({ id, seconds, lufs }) => ({ file: id, seconds, lufs })), ...[...new Map(SCORES.map((s) => [s.file, s])).values()].map((s) => ({ file: s.file, seconds: secondsOf(s), lufs: s.lufs }))];
const BUILD = ["node", "games/last-train/audio/build.ts"];

export const audio: AudioTable = {
  ...table,
  beds: [...table.beds, ...pieces.map((p) => ({ id: p.file, file: p.file, title: p.file, author: MADE_HERE, licence: MADE_HERE, evidence: "", source: "", sha256: "", bus: p.file, seconds: p.seconds }))],
  targets: { ...table.targets, bedLufs: { ...table.targets.bedLufs, ...Object.fromEntries(pieces.map((p) => [p.file, p.lufs])) } },
  bedBuild: { offline: [...BUILD, "--offline"], online: BUILD },
  sounds: { ...table.sounds, ...Object.fromEntries(Object.entries(HAND).map(([id, p]) => [id, { bus: handBus(id), variants: p.variants, level: p.level }])) },
  render: (id, variant) => (id in HAND ? renderPatch(id, HAND[id as HandSound], variant, table.targets.busPeak[handBus(id)]!) : table.render(id, variant)),
};
