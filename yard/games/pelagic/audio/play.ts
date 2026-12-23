/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />
// Pelagic's sound as the shell plays it (packages/shell/src/game.ts `GameAudio`): the sounds of patches.ts drawn in the
// page, the beds audio/build.ts builds into audio/built/, which git ignores (a checkout that has not built them plays its
// sounds over no bed), and the rules of cues.ts and chain.ts that choose among them.

import type { GameEvent } from "../../../packages/core/src/index.ts";
import type { AudioBed, AudioMix, AudioSound, Beat, BedHand, EventOf, GameAudio, GameShape, ModelOf } from "../../../packages/shell/src/game.ts";
import { Synth, hashString } from "../../../packages/client/tools/audio/synth.ts";
import { quiet } from "../../../packages/shell/src/art/coming.ts";
import type { BedId } from "./beds.ts";
import { BEDS, LAP, MEASURE, TAPE_RATE } from "./beds.ts";
import { conductor } from "./chain.ts";
import type { Cue, PelagicSound, Where } from "./cues.ts";
import { SOUNDS, bedsFor, bedsNext, busOf, cueOf, cueOfBeat } from "./cues.ts";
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

/** Unpacks the first of a bed's files the browser can into the page's own loop, once the page waits for none of its pictures: they come before its music. */
async function unpack(ctx: BaseAudioContext, files: readonly string[]): Promise<void> {
  await quiet();
  let why: unknown = null;
  for (const url of files) {
    try {
      const src = ctx.createBufferSource();
      src.buffer = await ctx.decodeAudioData(await (await fetch(url)).arrayBuffer());
      src.connect(ctx.destination);
      return src.start();
    } catch (e) {
      why = e;
    }
  }
  throw why;
}

/**
 * The beds built in this checkout, each by its files, the smaller first. A hunt's piece and its voices are kept whole in the
 * page, for a voice can lie in step only on a loop the page plays itself (the shell's `layerOf`); any other is played from
 * its file as it comes.
 */
export function bedsOf(built: Readonly<Record<string, string>>): Readonly<Record<string, AudioBed>> {
  const files: Record<string, string[]> = {};
  for (const ext of [".webm", ".m4a"])
    for (const [path, url] of Object.entries(built)) if (path.endsWith(ext)) (files[path.slice(path.lastIndexOf("/") + 1, -ext.length)] ??= []).push(url);
  const loops = new Map(BEDS.filter((b) => b.over !== undefined || Object.hasOwn(MEASURE, b.id)).map((b) => [b.id as string, b]));
  return Object.fromEntries(
    Object.entries(files).map(([id, f]): [string, AudioBed] => {
      const b = loops.get(id);
      return [id, b === undefined ? { files: f } : { seconds: b.seconds, rate: TAPE_RATE, ...(b.over === undefined ? {} : { layerOf: b.over, tail: LAP }), draw: (ctx) => unpack(ctx, f) }];
    }),
  );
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
  /** The piece the page plays, and the one that is over: no voice comes in on that, for it would sing alone. */
  let plays: BedId | null = null;
  let over: BedId | null = null;
  const ends = (b: Beat): void => {
    if (b.beat !== "own" || !Object.hasOwn(MUSIC_ENDS, b.move)) return;
    over = plays;
    music?.end(b.ms * MUSIC_ENDS[b.move]!);
  };
  return {
    sounds: SOUND_TABLE,
    beds,
    mix: MIX,
    event: (e: EventOf<G>) => (hers.acted(), heard(cueOf(e as GameEvent))),
    beat: (b) => (ends(b), heard(cueOfBeat(b))),
    bedHand: (h) => void (music = h),
    touch: hers.touch,
    page: (from, to) => (hers.acted(), turned(from, to)),
    over: overTurned,
    model: (from, to) => {
      const [was, is] = [held(from), held(to)];
      // She has a turn again: it was not the end (the first lesson has her try once more in the same water).
      if (is.turn !== null && is.turn !== was.turn) {
        over = null;
        music?.again();
      }
      return hers.changed(was, is);
    },
    at,
    bed: (page, where: Where) => {
      const [id, ...voices] = bedsFor(page, where);
      if (id !== plays) over = null;
      plays = id;
      return [id, ...(over === null ? voices : [])].filter((b) => beds[id] !== undefined && beds[b] !== undefined);
    },
    soon: bedsNext,
    // Where END TURN would take her last arm the sea closes over her, as the picture darkens: what is low in the music is heard, and the rest is back as she guards.
    muffled: (page, obs) => page === "fight" && obs !== null && (at(obs) as Where).dies === true,
    // Many beds: a page fetches the ones it plays, and keeps a hunt's piece with its two voices and one more past their page.
    loads: "wanted",
    loopsKept: 4,
    // Her hand's sounds are drawn before her first press, so that one is heard too.
    early: true,
  };
}

const BUILT = bedsOf(import.meta.glob<string>("./built/*.{webm,m4a}", { eager: true, query: "?url", import: "default" }));
