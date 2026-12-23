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
import type { Beat, GameAudio, PageKind, SoundAsk } from "../../../packages/shell/src/game.ts";
import { PATCHES } from "../audio/patches.ts";
import type { TrainSound } from "../audio/patches.ts";
import { kindOf } from "./going.ts";
import type { LtEvent, Model, Shape } from "./shape.tsx";
import { FALLS_HOME_MS, ZONE } from "./shape.tsx";

/** Every sound the game has. */
export type Sound = TrainSound | SharedSound;

/** A card new to the deck that lands on the draw pile is a Cinder: the ash alone puts one there. */
const landed = (e: LtEvent): boolean => e.e === "cardMoved" && (e as { from?: unknown }).from === ZONE.deck && ["window", "unseen"].includes(String((e as { to?: unknown }).to));

function eventSound(e: LtEvent): Sound | null {
  if (landed(e)) return "ash.cinder";
  // A fight won is heard as its last foe falls (beats.tsx).
  if (e.e === "encounterEnded") return null;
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

/** A stop's page gives way to the chart, or the chart to it; or the turn has played out and the lever falls home: the drop it was pulled with, smaller. Only where it is still there to be seen, in a fight that goes on. */
function modelSound(from: Model, to: Model): SoundAsk | null {
  const [left, comes] = [kindOf(from), kindOf(to)];
  if ((left === "stop" && comes === "chart") || (left === "chart" && comes === "stop")) return chartTurns("stop");
  const over = from.ending !== undefined && to.ending === undefined;
  return over && to.obs?.fight != null ? { sound: "lever.drop" satisfies Sound, after: FALLS_HOME_MS, gain: -8, rate: 0.9 } : null;
}

/** The act's chart unrolled over the land a fight was won on; and quicker, as it closes over a stop's page or opens on one or on a fight. */
const chartTurns = (on: "land" | "stop"): SoundAsk => ({ sound: "chart.open" satisfies Sound, ...(on === "land" ? {} : { rate: 1.25, gain: -4 }) });
const CHART: ReadonlySet<PageKind> = new Set(["run", "rest"]);
const STOPS: ReadonlySet<PageKind> = new Set(["fight", "reward", "service"]);
function pageSound(from: PageKind, to: PageKind): SoundAsk | null {
  if (CHART.has(to)) return from === "reward" ? chartTurns("land") : from === "service" ? chartTurns("stop") : null;
  return CHART.has(from) && STOPS.has(to) ? chartTurns("stop") : null;
}

const shared = sharedAudio<Shape>(import.meta.glob<string>("../audio/built/*.{webm,m4a}", { eager: true, query: "?url", import: "default" }));

export const audio: GameAudio<Shape> = { ...shared, sounds: soundsFrom({ ...SHARED_PATCHES, ...PATCHES }), event: eventSound, beat: beatSound, page: pageSound, model: modelSound };
