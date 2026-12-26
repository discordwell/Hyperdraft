// A page of the fixture's game with a sound of its own, for the sound tests: what is heard of it is read from the page's
// graph (node/audio-world.ts), and its clock and the audio clock are moved on together.

import { expect } from "vitest";
import { installAudio } from "../src/audio/install.ts";
import type { DrawnBed } from "../src/audio/player.ts";
import type { AudioSound, Beat, CueTable, GameAudio, GameClient, Speed } from "../src/game.ts";
import { createReplayer } from "../src/stage/timeline.ts";
import { RecordingWorld } from "../node/audio-world.ts";
import type { TinyShape } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { testStore } from "./helpers.ts";

export const flush = async (): Promise<void> => {
  for (let i = 0; i < 40; i++) await Promise.resolve();
};

export const tone = (bus: AudioSound["bus"] = "effects", variants = 1): AudioSound => ({ bus, variants, ms: 120, level: -2, draw: () => undefined });
export const loop = (seconds: number): DrawnBed => ({ seconds, draw: () => undefined });
/** A game's sound: two loops, the sea and a tune over it, and a track that is a file. */
export const BEDS = { sea: loop(6), tune: loop(5), track: { files: ["track.webm"] } };

/** The fixture's cues, with these beats as well where a hit lands. */
export const onHit = (...beats: readonly Beat[]): CueTable<TinyShape> => ({ ...tiny.cues, beats: (cue, at) => [...tiny.cues.beats(cue, at), ...(cue.t === "event" && cue.event.e === "hit" ? beats : [])] });

export function page<W extends RecordingWorld = RecordingWorld>(audio: Partial<GameAudio<TinyShape>> & Pick<GameAudio<TinyShape>, "bed">, o: { readonly world?: W; readonly cues?: CueTable<TinyShape>; readonly speed?: Speed } = {}) {
  const world = o.world ?? (new RecordingWorld() as W), game = { ...tiny, audio: { sounds: {}, beds: BEDS, ...audio }, cues: o.cues ?? tiny.cues } as GameClient<TinyShape>;
  const { store, clock } = testStore({ game, speed: o.speed ?? "normal", replayer: createReplayer });
  let press = (): void => {}, show = (_: boolean): void => {};
  const player = installAudio(store, world, (fn) => ((press = fn), () => undefined), (fn) => ((show = fn), () => undefined))!;
  const go = async (ms: number): Promise<void> => {
    for (let i = 0; i < ms; i += 10) {
      world.now += 0.01;
      clock.advance(10);
      await flush();
    }
  };
  return {
    world, store, player, go,
    /** The player's press, by which a browser lets a page be heard. */
    press: async () => (press(), flush()),
    show: async (on: boolean) => (show(on), flush()),
    /** His blow, begun and not yet played. */
    strikes: () => expect(store.press(store.getSnapshot().legal.find((l) => l.action.t === "play" && store.obs()!.hand.find((h) => l.action.t === "play" && h.uid === l.action.uid)?.card === "hit")!.key)).toBeNull(),
    /** When a sound was heard, in s of the audio clock: what was cut before it began was not. */
    when: (sound: AudioSound) => world.started.filter((s) => s.drawn !== null && "sound" in s.drawn && s.drawn.sound === sound && (s.cut === null || s.cut.at > s.at)).map((s) => s.at),
    /** The beds that are heard now: the loops themselves, and the names of the files that play. */
    beds: () => world.bedsHeard().filter((b) => typeof b !== "string" || !world.elements[world.files.indexOf(b)]!.paused),
    /** Each time a loop began: when, and from where in itself. */
    began: (bed: DrawnBed) => world.started.filter((s) => s.drawn !== null && "bed" in s.drawn && s.drawn.bed === bed).map((s) => ({ at: s.at, from: s.from })),
  };
}
