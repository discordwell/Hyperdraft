/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />
// Last Train's sound: its own (audio/patches.ts) for the lever, the fire, the train at work, the cows and a Cinder, and
// the shell's nine for the rest, by its beats, over one track (packages/shell/src/audio/shared.ts; audio/track.ts). The
// track's files are built, not committed: a checkout that has not built them plays no music. The player's own hand on the
// page (audio/hand.ts) is heard by touch.ts.
//
// A sound that needs to know more than one event does (how many came before it, how long after its cue) is asked for by
// the cue table (beats.tsx); what an event or a card's flight says by itself is here.

import { ahead } from "../../../packages/shell/src/art/ahead.ts";
import { hasCome, onceHere, quiet } from "../../../packages/shell/src/art/coming.ts";
import { slowLine } from "../../../packages/shell/src/art/line.ts";
import { filesOf } from "../../../packages/shell/src/art/resolve.ts";
import { sharedBeat, sharedEvent, soundsFrom } from "../../../packages/shell/src/audio/shared.ts";
import { SHARED_PATCHES } from "../../../packages/shell/src/audio/patches.ts";
import type { SharedSound } from "../../../packages/shell/src/audio/patches.ts";
import type { Beat, GameAudio, PageKind, SoundAsk } from "../../../packages/shell/src/game.ts";
import { bedsHere } from "../audio/beds.ts";
import { HAND, handBus } from "../audio/hand.ts";
import type { HandSound } from "../audio/hand.ts";
import { OPENS } from "../audio/score-list.ts";
import { SOUNDS as HERS } from "../audio/sounds.ts";
import type { TrainSound } from "../audio/sounds.ts";
import { TRACK } from "../audio/track.ts";
import { art } from "./art.tsx";
import { bedAt, bedsAhead, bedsUnder, trackOn } from "./beds.ts";
import { kindOf, stoodStill } from "./going.ts";
import { INTRO } from "./intro.ts";
import { punched } from "./lesson.ts";
import { fightWhole } from "./next.ts";
import type { LtEvent, LtObs, Model, Shape } from "./shape.tsx";
import { COMES, FALLS_HOME_MS, ZONE } from "./shape.tsx";
import { bedHand } from "./heard-now.ts";
import { encounterOf } from "./table.tsx";
import { AFTER } from "./telling.ts";
import { CHART_TURNS, hand, hearsThePage } from "./touch.ts";
import { turnBackMs } from "../../../packages/shell/src/ui/hand/undone.ts";
import { turnedBack } from "../../../packages/shell/src/ui/hand/way.ts";

/** Every sound the game has. */
export type Sound = TrainSound | HandSound | SharedSound;

function eventSound(e: LtEvent): Sound | null {
  // A fight won is heard as its last foe falls (beats.tsx).
  if (e.e === "encounterEnded") return null;
  // A run lost is a train that stops (beats.tsx); one won has the Devil's fall, and then its music (beds.ts).
  if (e.e === "runEnded") return null;
  return sharedEvent(e);
}

/** What client/heard.ts has a body, a voice or a ring for: the beat alone says nothing. */
const TOLD: ReadonlySet<Beat["beat"]> = new Set(["hit", "guard", "defeat", "heal", "status"]);

const onCar = (zone: string): boolean => zone.startsWith("car:");

/**
 * A card's flight onto a carriage is the carriage's, coupled there (one laid there: heard.ts). One off a carriage to
 * the discard pile is heard by what took it off (beats.tsx): a carriage that burns up is a burst, and no card put away.
 */
function beatSound(b: Beat): Sound | null {
  if (TOLD.has(b.beat)) return null;
  if (b.beat !== "card") return sharedBeat(b);
  if (onCar(b.to)) return "train.couple";
  return b.to.startsWith("lay:") || (onCar(b.from) && b.to === ZONE.discard) ? null : sharedBeat(b);
}

/**
 * What a change of the page says with no cue to tell it. A stop's page gives way to the chart, or the chart to it. In a
 * fight that goes on, the turn has played out and the lever falls home: the drop it was pulled with, smaller. The
 * lesson's ticket is punched as its step is done, and the next is heard as it is seen to come (shape.tsx `COMES`); one
 * skipped goes without a sound.
 */
function modelSound(from: Model, to: Model): readonly SoundAsk[] {
  const [left, comes] = [kindOf(from), kindOf(to)];
  if (left === "stop" && comes === "chart") return stoodStill(to) ? [] : [CHART_TURNS];
  if (left === "chart" && comes === "stop") return [CHART_TURNS];
  if (to.obs?.fight == null) return [];
  const stands = (m: Model): string | null => (m.lesson?.missed === undefined ? (m.lesson?.step ?? null) : `${m.lesson.missed} again`);
  const [was, now] = [stands(from), stands(to)];
  return [
    ...handsTurn(from, to),
    ...(from.ending !== undefined && to.ending === undefined ? [{ sound: "lever.drop" satisfies Sound, after: FALLS_HOME_MS, gain: -8, rate: 0.9 }] : []),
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

const CHART: ReadonlySet<PageKind> = new Set(["run", "rest"]);
const STOPS: ReadonlySet<PageKind> = new Set(["fight", "reward", "service"]);
const pageSound = (from: PageKind, to: PageKind, m: Model | null): SoundAsk | null => ((CHART.has(from) && STOPS.has(to)) || (CHART.has(to) && from === "service" && (m === null || !stoodStill(m))) ? CHART_TURNS : null);

/**
 * What is played from a small file comes after what the fight she is in, or comes to next, opens on: it is seen before it is
 * heard. A slow line's track comes as soon as the story's paintings are here, for the line has no quiet moment from there
 * on until the fight stands: filmed on one, it was asked for as that opened, and shared the line with it.
 */
const beds = bedsHere(import.meta.glob<string>("../audio/built/*.{webm,m4a}", { eager: true, query: "?url", import: "default" }), {
  piece: () => quiet().then(() => ahead.opened()),
  opens: () => Promise.race([quiet(), Promise.all([...INTRO.screens!.map((s) => s.picture), AFTER].flatMap((key) => filesOf(art, key)).map((url) => new Promise<void>((go) => onceHere(url, go))))]),
});
const here = <T extends string>(ids: readonly T[]): readonly T[] => ids.filter((id) => id in beds);

const track = trackOn(() => OPENS.id in beds && slowLine());

/**
 * In the order they are drawn, one by one: before the first press of all where the browser finds the time, else from that
 * press on. So what the title is left by comes first, a start's and CONTINUE's, then the rest of the hand.
 */
const FIRST: readonly HandSound[] = ["hand.latch", "hand.start"];
const ofHand = soundsFrom<string>(HAND);
const SOUNDS = { ...Object.fromEntries([...FIRST, ...Object.keys(HAND)].map((id) => [id, { ...ofHand[id]!, bus: handBus(id) }])), ...soundsFrom({ ...SHARED_PATCHES, ...HERS }) };
const hers = hand(() => performance.now());
hearsThePage();

/**
 * A session, the chart, three fights, a shop and a boss, is heard at -20 LUFS, as every game of the
 * yard is; a chart with the track on it is no louder than the fight it leads to.
 */
const GAIN = { master: 5.8, music: -8 } as const;
/** How far wheels and music stand down for a train that is lost, dB: out of hearing. */
const HUSHED = 60;

/** Where she stands, as the beds were last told of it. */
let stands: LtObs | null = null;

export const audio: GameAudio<Shape> = {
  sounds: SOUNDS,
  beds,
  mix: { gain: GAIN },
  early: true,
  at: (o) => bedAt((stands = o)),
  bed: (page, at) => here(bedsUnder(page, at)).map((id) => (id === TRACK ? track(page) : id)),
  fetches: (page) => (page === "fight" && stands !== null && fightWhole(stands)?.every(hasCome) === true ? here([TRACK]) : []),
  soon: (page, at) => here(bedsAhead(page, at)),
  // From her last blow on there is nothing under what is heard of her, until the last page is there and the wind with it.
  hush: (page, _, m) => (page === "fight" && m?.view != null && m.view.inner.hp <= 0 ? HUSHED : 0),
  event: eventSound,
  beat: beatSound,
  bedHand,
  touch: hers.touch,
  // Iron under iron, a blow of the middle size: what a volume let go in the settings is tried by.
  blow: { sound: "iron.2" satisfies Sound },
  // Her hand hears of every page that turns, for a press answers for one change of it (touch.ts).
  page: (from, to, _, m) => [hers.page(m) ?? [], pageSound(from, to, m ?? null) ?? []].flat(),
  over: hers.over,
  model: (from, to) => [hers.model(from, to) ?? [], modelSound(from, to)].flat(),
};
