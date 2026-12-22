/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />
// Last Train's sound: its own (audio/patches.ts) for the lever, the fire, the train at work, the cows and a Cinder, and
// the shell's nine for the rest, by its beats, over one track (packages/shell/src/audio/shared.ts; audio/track.ts). The
// track's files are built, not committed: a checkout that has not built them plays no music.
//
// A sound that needs to know more than one event does (how many came before it, how long after its cue) is asked for by
// the cue table (beats.tsx); what an event or a card's flight says by itself is here.

import { sharedAudio, sharedBeat, sharedEvent, soundsFrom } from "../../../packages/shell/src/audio/shared.ts";
import { SHARED_PATCHES } from "../../../packages/shell/src/audio/patches.ts";
import type { SharedSound } from "../../../packages/shell/src/audio/patches.ts";
import type { Beat, GameAudio } from "../../../packages/shell/src/game.ts";
import { PATCHES } from "../audio/patches.ts";
import type { TrainSound } from "../audio/patches.ts";
import type { LtEvent, Shape } from "./shape.tsx";
import { ZONE } from "./shape.tsx";

/** Every sound the game has. */
export type Sound = TrainSound | SharedSound;

/** A card new to the deck that lands on the draw pile is a Cinder: the ash alone puts one there. */
const landed = (e: LtEvent): boolean => e.e === "cardMoved" && (e as { from?: unknown }).from === ZONE.deck && ["window", "unseen"].includes(String((e as { to?: unknown }).to));

function eventSound(e: LtEvent): Sound | null {
  if (landed(e)) return "ash.cinder";
  return sharedEvent(e);
}

/** A card's flight onto a carriage is the carriage's: laid there to go on as the turn ends, or coupled. */
function beatSound(b: Beat): Sound | null {
  const onto = b.beat === "card" ? /^(lay|car):/.exec(b.to)?.[1] : undefined;
  return onto === undefined ? sharedBeat(b) : onto === "lay" ? "train.lay" : "train.couple";
}

const shared = sharedAudio<Shape>(import.meta.glob<string>("../audio/built/*.{webm,m4a}", { eager: true, query: "?url", import: "default" }));

export const audio: GameAudio<Shape> = { ...shared, sounds: soundsFrom({ ...SHARED_PATCHES, ...PATCHES }), event: eventSound, beat: beatSound };
