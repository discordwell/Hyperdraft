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
import type { SharedSound } from "../../../packages/shell/src/audio/patches.ts";
import type { Beat, GameAudio, PageKind, SoundAsk } from "../../../packages/shell/src/game.ts";
import { HAND, handBus } from "../audio/hand.ts";
import type { HandSound } from "../audio/hand.ts";
import { PATCHES } from "../audio/patches.ts";
import type { TrainSound } from "../audio/patches.ts";
import { SIGHT_GOES, sightGoes } from "./ahead.tsx";
import { kindOf } from "./going.ts";
import { punched } from "./lesson.ts";
import type { LtEvent, Model, Shape } from "./shape.tsx";
import { COMES, FALLS_HOME_MS, ZONE } from "./shape.tsx";
import { encounterOf } from "./table.tsx";
import { hand } from "./touch.ts";
import { turnBackMs } from "../../../packages/shell/src/ui/hand/undone.ts";
import { turnedBack } from "../../../packages/shell/src/ui/hand/way.ts";

/** Every sound the game has. */
export type Sound = TrainSound | HandSound | SharedSound;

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

/**
 * What a change of the page says with no cue to tell it. A stop's page gives way to the chart, or the chart to it. In a
 * fight that goes on, the turn has played out and the lever falls home: the drop it was pulled with, smaller. The
 * lesson's ticket is punched as its step is done, and the next is heard as it is seen to come (shape.tsx `COMES`); one
 * skipped goes without a sound. The sight shuts on another foe with the click of a ratchet, once it is there (ahead.tsx).
 */
function modelSound(from: Model, to: Model): readonly SoundAsk[] {
  const [left, comes] = [kindOf(from), kindOf(to)];
  if ((left === "stop" && comes === "chart") || (left === "chart" && comes === "stop")) return [CHART_TURNS];
  if (to.obs?.fight == null) return [];
  const sights = from.obs?.fight != null && from.obs.inner.run.day === to.obs.inner.run.day && from.obs.fight.aim !== to.obs.fight.aim && from.obs.fight.aim !== null && to.obs.fight.aim !== null;
  const stands = (m: Model): string | null => (m.lesson?.missed === undefined ? (m.lesson?.step ?? null) : `${m.lesson.missed} again`);
  const [was, now] = [stands(from), stands(to)];
  return [
    ...handsTurn(from, to),
    ...(from.ending !== undefined && to.ending === undefined ? [{ sound: "lever.drop" satisfies Sound, after: FALLS_HOME_MS, gain: -8, rate: 0.9 }] : []),
    ...(sights ? [{ sound: "lever.notch" satisfies Sound, after: sightGoes(to.shell.settings) * (1 - SIGHT_GOES.shuts), real: true as const, gain: -8, rate: 1.5 }] : []),
    ...(was !== null && was !== now && to.lesson !== undefined && punched(to.lesson).some((s) => s === was) ? [{ sound: "lesson.punch" satisfies Sound }] : []),
    ...(now !== null && was !== now ? [{ sound: "lesson.ticket" satisfies Sound, after: COMES.after, real: true as const }] : []),
  ];
}

/** A turn brought back (the lesson's AGAIN): the hand it leaves is put away, and each card of the one it brings is heard as it comes out of the pile (the shell's `Effects.handTurns`). */
function handsTurn(from: Model, to: Model): readonly SoundAsk[] {
  const [left, came] = [from.obs, to.obs].map((o) => (o == null ? null : encounterOf(o)));
  if (left == null || came == null || from.obs!.inner.run.day !== to.obs!.inner.run.day || came.turn >= left.turn) return [];
  const uids = [left, came].map((e) => e.hand.map((h) => h.uid));
  const at = turnedBack(turnBackMs(undefined, to.shell.settings) ?? 0, 1, uids[1]!.filter((u) => !uids[0]!.includes(u)).length);
  if (at.flies === 0) return [];
  return [{ sound: "card.slide" satisfies Sound, real: true }, ...at.come.map((after): SoundAsk => ({ sound: "card.draw" satisfies Sound, after, real: true }))];
}

/** The act's chart closes over a stop's page, or opens on one or on a fight: quicker than it is unrolled over the land a fight was won on (beats.tsx `day`). */
const CHART_TURNS: SoundAsk = { sound: "chart.open" satisfies Sound, rate: 1.25, gain: -4 };
const CHART: ReadonlySet<PageKind> = new Set(["run", "rest"]);
const STOPS: ReadonlySet<PageKind> = new Set(["fight", "reward", "service"]);
const pageSound = (from: PageKind, to: PageKind): SoundAsk | null => ((CHART.has(from) && STOPS.has(to)) || (CHART.has(to) && from === "service") ? CHART_TURNS : null);

const shared = sharedAudio<Shape>(import.meta.glob<string>("../audio/built/*.{webm,m4a}", { eager: true, query: "?url", import: "default" }));

/** The hand's sounds come first, so that they are the first drawn, and before the first press of all: that one is answered too. */
const SOUNDS = { ...Object.fromEntries(Object.entries(soundsFrom<string>(HAND)).map(([id, s]) => [id, { ...s, bus: handBus(id) }])), ...soundsFrom({ ...SHARED_PATCHES, ...PATCHES }) };
const hers = hand(() => performance.now());

export const audio: GameAudio<Shape> = {
  ...shared,
  sounds: SOUNDS,
  early: true,
  event: eventSound,
  beat: beatSound,
  touch: hers.touch,
  page: (from, to) => (hers.page(), pageSound(from, to)),
  over: hers.over,
  model: (from, to) => [hers.model(from, to) ?? [], modelSound(from, to)].flat(),
};
