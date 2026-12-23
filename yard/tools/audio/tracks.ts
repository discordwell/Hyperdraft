// The tracks the first game already has, for any game that wants one: eight pieces of music and three loops of a place,
// each CC0 by its own page and pinned to its file (packages/client/tools/audio/music.ts `TRACKS`, which wrote the facts
// read here). A game names its track once, in `audio/track.ts`; its table (shared.ts), its music's build (build.ts) and
// its credits page all read the name from there, and no fact of a track is typed twice.
//
// This file is data and words only: a game's client reads it for its credits, so it imports nothing of Node's.

import type { AudioFile } from "../../packages/client/src/audio/files.ts";
import { AUDIO_MANIFEST } from "../../packages/client/src/audio/manifest.gen.ts";
import type { Credits } from "../../packages/protocol/src/credits.ts";
import { creditOf } from "../../packages/protocol/src/credits.ts";

export type TrackId = AudioFile["id"];

export function trackOf(id: TrackId): AudioFile {
  const f = AUDIO_MANIFEST.find((x) => x.id === id);
  if (f === undefined) throw new Error(`no track ${id} in the first game's manifest`);
  return f;
}

/** The part of a game's credits page that names its track and its author, with the page that gives it away. */
export function trackCredits(id: TrackId): Credits {
  const f = trackOf(id);
  return [{ title: "Music", lines: [creditOf({ title: f.title, by: f.author, licence: f.licence, page: f.evidence })] }];
}
