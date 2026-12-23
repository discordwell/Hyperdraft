/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />
// Last Train's sound: its own (audio/patches.ts) for the lever, the fire, the train at work, the cows and a Cinder, and
// the shell's nine for the rest, by its beats, over one track (packages/shell/src/audio/shared.ts; audio/track.ts). The
// track's files are built, not committed: a checkout that has not built them plays no music. The player's own hand on the
// page (audio/hand.ts) is heard by touch.ts.
//
// A sound that needs to know more than one event does (how many came before it, how long after its cue) is asked for by
// the cue table (beats.tsx); what an event or a card's flight says by itself is here.

import { sharedAudio, sharedBeat, sharedEvent, soundsFrom } from "../../../packages/shell/src/audio/shared.ts";
import { SHARED_PATCHES } from "../../../packages/shell/src/audio/patches.ts";
import type { Patch, SharedSound } from "../../../packages/shell/src/audio/patches.ts";
import type { Beat, GameAudio, SoundAsk } from "../../../packages/shell/src/game.ts";
import { HAND, handBus } from "../audio/hand.ts";
import type { HandSound } from "../audio/hand.ts";
import { PATCHES } from "../audio/patches.ts";
import type { TrainSound } from "../audio/patches.ts";
import type { LtEvent, Model, Shape } from "./shape.tsx";
import { FALLS_HOME_MS, ZONE } from "./shape.tsx";
import { hand } from "./touch.ts";

/** Every sound the game has. */
export type Sound = TrainSound | HandSound | SharedSound;

/** A card new to the deck that lands on the draw pile is a Cinder: the ash alone puts one there. */
const landed = (e: LtEvent): boolean => e.e === "cardMoved" && (e as { from?: unknown }).from === ZONE.deck && ["window", "unseen"].includes(String((e as { to?: unknown }).to));

function eventSound(e: LtEvent): Sound | null {
  if (landed(e)) return "ash.cinder";
  return sharedEvent(e);
}

const onCar = (zone: string): boolean => zone.startsWith("car:");

/**
 * A card's flight onto a carriage is the carriage's: laid there to go on as the turn ends, or coupled. One off a carriage to
 * the discard pile is heard by what took it off (beats.tsx): a carriage that burns up is a burst, and no card put away.
 */
function beatSound(b: Beat): Sound | null {
  if (b.beat !== "card") return sharedBeat(b);
  if (onCar(b.to)) return "train.couple";
  if (b.to.startsWith("lay:")) return "train.lay";
  return onCar(b.from) && b.to === ZONE.discard ? null : sharedBeat(b);
}

/** The turn has played out and the lever falls home: the drop it was pulled with, smaller. Only where it is still there to be seen, in a fight that goes on. */
function modelSound(from: Model, to: Model): SoundAsk | null {
  const over = from.ending !== undefined && to.ending === undefined;
  return over && to.obs?.fight != null ? { sound: "lever.drop" satisfies Sound, after: FALLS_HOME_MS, gain: -8, rate: 0.9 } : null;
}

const shared = sharedAudio<Shape>(import.meta.glob<string>("../audio/built/*.{webm,m4a}", { eager: true, query: "?url", import: "default" }));

/** The hand's sounds come first, so that they are the first drawn, and before the first press of all: that one is answered too. */
const SOUNDS = { ...Object.fromEntries(Object.entries(soundsFrom<string>(HAND)).map(([id, s]) => [id, { ...s, bus: handBus(id) }])), ...soundsFrom({ ...SHARED_PATCHES, ...PATCHES }) };
const hers = hand(() => performance.now());

export const audio: GameAudio<Shape> = { ...shared, sounds: SOUNDS, early: true, event: eventSound, beat: beatSound, touch: hers.touch, over: hers.over, model: (from, to) => hers.model(from, to) ?? modelSound(from, to) };
