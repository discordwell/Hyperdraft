/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />
// Pelagic's sound as the shell plays it (packages/shell/src/game.ts `GameAudio`): the sounds of patches.ts drawn in the
// page, the beds audio/build.ts builds into audio/built/, which git ignores (a checkout that has not built them plays its
// sounds over no bed), and the rules of cues.ts and chain.ts that choose among them.

import type { GameEvent } from "../../../packages/core/src/index.ts";
import type { AudioBed, AudioMix, AudioSound, Beat, BedHand, EventOf, GameAudio, GameShape, ModelOf } from "../../../packages/shell/src/game.ts";
import { Synth, hashString } from "../../../packages/client/tools/audio/synth.ts";
import { conductor } from "./chain.ts";
import type { Cue, PelagicSound, Where } from "./cues.ts";
import { SOUNDS, bedFor, busOf, cueOf, cueOfBeat } from "./cues.ts";
import { MIX } from "./mix.ts";
import { PATCHES } from "./patches.ts";
import type { Held } from "./touch.ts";
import { hand, overTurned, turned } from "./touch.ts";

export { MIX };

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

/** A hunt's music ends with the blow that ends the hunt: under the hunter's fall and a little past it, so the calm water comes up as the last of it goes; and at once as Maren falls. In parts of the fall. */
const MUSIC_ENDS: Readonly<Record<string, number>> = { fell: 1.8, lost: 0.1 };

/** What the client reads for the table: where the run stands (`bedAt`), and what a page holds beside its kind (`heldOf`). */
export type Read<G extends GameShape> = { readonly at: NonNullable<GameAudio<G>["at"]>; readonly held: (m: ModelOf<G>) => Held };

/** The table a client gives the shell. `beds` and `now` are the built ones and the page's clock, given only by a test. */
export function pelagicAudio<G extends GameShape>({ at, held }: Read<G>, beds: Readonly<Record<string, AudioBed>> = BUILT, now: () => number = () => performance.now()): GameAudio<G> {
  const conduct = conductor(now, (id) => PATCHES[id].ms * HEARD);
  const heard = (c: Cue | null): PelagicSound | null => (c === null ? null : conduct(c));
  const hers = hand(now);
  let music: BedHand | null = null;
  const ends = (b: Beat): void => {
    if (b.beat === "own" && Object.hasOwn(MUSIC_ENDS, b.move)) music?.end(b.ms * MUSIC_ENDS[b.move]!);
  };
  return {
    sounds: SOUND_TABLE,
    beds,
    mix: MIX,
    event: (e: EventOf<G>) => (hers.acted(), heard(cueOf(e as GameEvent))),
    beat: (b) => (ends(b), heard(cueOfBeat(b))),
    bedHand: (h) => void (music = h),
    touch: hers.touch,
    blow: { sound: "strike.mid" },
    page: (from, to) => (hers.acted(), turned(from, to)),
    over: overTurned,
    model: (from, to) => {
      const [was, is] = [held(from), held(to)];
      // She has a turn again: it was not the end (the first lesson has her try once more in the same water).
      if (is.turn !== null && is.turn !== was.turn) music?.again();
      return hers.changed(was, is);
    },
    at,
    bed: (page, where: Where) => {
      const id = bedFor(page, where);
      return beds[id] === undefined ? null : id;
    },
    // Many beds: a page fetches the ones it plays.
    loads: "wanted",
    // Her hand's sounds are drawn before her first press, so that one is heard too.
    early: true,
  };
}

const BUILT = bedsOf(import.meta.glob<string>("./built/*.{webm,m4a}", { eager: true, query: "?url", import: "default" }));
