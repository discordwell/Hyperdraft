/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />
// Pelagic's sound as the shell plays it (packages/shell/src/game.ts `GameAudio`): the sounds of patches.ts drawn in the
// page, the beds audio/build.ts builds into audio/built/, which git ignores (a checkout that has not built them plays its
// sounds over no bed), and the rules of cues.ts and chain.ts that choose among them.

import type { GameEvent } from "../../../packages/core/src/index.ts";
import type { AudioBed, AudioMix, AudioSound, EventOf, GameAudio, GameShape } from "../../../packages/shell/src/game.ts";
import { Synth, hashString } from "../../../packages/client/tools/audio/synth.ts";
import { conductor } from "./chain.ts";
import type { Cue, PelagicSound } from "./cues.ts";
import { SOUNDS, bedFor, busOf, cueOf, cueOfBeat } from "./cues.ts";
import { PATCHES } from "./patches.ts";

/**
 * The mix. The shell's one limiter stands over the beds and the sounds together, and here it does more than guard the
 * ceiling. It begins to hold just over a middling blow, and what is heavy is made to go well past it (`level` in
 * patches.ts), so a heavy blow presses the bed down by about 4 dB and lets it up again within half a second, and nothing
 * adds up past about -8 dBFS. A chain's small sounds stay under it and leave the bed alone. A limiter that begins so low
 * gives back 0.57 dB for each dB of its threshold (Web Audio's own make-up gain), and the master is lowered to match.
 */
export const MIX = {
  busPeak: { effects: -6, ui: -14 },
  momentaryUnderPeak: 12,
  truePeak: -26,
  gain: { master: -15.3, music: -12.5, effects: 0, ui: 0 },
  // One water gives way to another; it is never cut.
  crossfadeMs: 2600,
} as const satisfies AudioMix;

/** Every sound, seeded as the shared renderer seeds its takes (packages/client/tools/audio/render-sfx.ts `renderPatch`). */
export const SOUND_TABLE: Readonly<Record<string, AudioSound>> = Object.fromEntries(
  SOUNDS.map((id): [PelagicSound, AudioSound] => {
    const p = PATCHES[id];
    return [id, { bus: busOf(id), variants: p.variants, ms: p.ms, level: p.level, draw: (ctx, variant) => p.draw(new Synth(ctx, hashString(id) + variant * 7919)) }];
  }),
);

/** The beds built in this checkout: each one's files, the smaller first. */
export function bedsOf(built: Readonly<Record<string, string>>): Readonly<Record<string, AudioBed>> {
  const files: Record<string, string[]> = {};
  for (const ext of [".webm", ".m4a"])
    for (const [path, url] of Object.entries(built)) if (path.endsWith(ext)) (files[path.slice(path.lastIndexOf("/") + 1, -ext.length)] ??= []).push(url);
  return Object.fromEntries(Object.entries(files).map(([id, f]) => [id, { files: f }]));
}

/** A sound is heard for about this much of its take; the rest is its tail. */
const HEARD = 0.6;

/**
 * The table a client gives the shell. `at`: where the run stands (the client's `bedAt`). `beds` and `now` are the built
 * ones and the page's clock, given only by a test.
 */
export function pelagicAudio<G extends GameShape>(at: NonNullable<GameAudio<G>["at"]>, beds: Readonly<Record<string, AudioBed>> = BUILT, now: () => number = () => performance.now()): GameAudio<G> {
  const conduct = conductor(now, (id) => PATCHES[id].ms * HEARD);
  const heard = (c: Cue | null): PelagicSound | null => (c === null ? null : conduct(c));
  return {
    sounds: SOUND_TABLE,
    beds,
    mix: MIX,
    event: (e: EventOf<G>) => heard(cueOf(e as GameEvent)),
    beat: (b) => heard(cueOfBeat(b)),
    at,
    bed: (page, where) => {
      const id = bedFor(page, where);
      return beds[id] === undefined ? null : id;
    },
    // Nine beds: a page fetches the ones it plays.
    loads: "wanted",
  };
}

const BUILT = bedsOf(import.meta.glob<string>("./built/*.{webm,m4a}", { eager: true, query: "?url", import: "default" }));
