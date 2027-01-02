/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />
// Last Train's sound: its own (audio/patches.ts) for the lever, the fire, the train at work, the cows and a Cinder, and
// the shell's nine for the rest (packages/shell/src/audio/shared.ts), by its beats, over the train's own rolling
// (audio/roll.ts) and one of its four songs (tune.ts). The player's own hand on the page (audio/hand.ts) is heard by touch.ts.
//
// A sound that needs to know more than one event does (how many came before it, how long after its cue) is asked for by
// the cue table (beats.tsx); what an event or a card's flight says by itself is here.

import { sparing } from "../../../packages/shell/src/art/ahead.ts";
import { quiet } from "../../../packages/shell/src/art/coming.ts";
import { slowLine } from "../../../packages/shell/src/art/line.ts";
import { filesOf } from "../../../packages/shell/src/art/resolve.ts";
import { sharedBeat, sharedEvent, soundsFrom } from "../../../packages/shell/src/audio/shared.ts";
import type { Songs, Turn } from "../../../packages/shell/src/audio/songs.ts";
import { songAhead, songsBed } from "../../../packages/shell/src/audio/songs.ts";
import { SHARED_PATCHES } from "../../../packages/shell/src/audio/patches.ts";
import type { SharedSound } from "../../../packages/shell/src/audio/patches.ts";
import type { Beat, GameAudio, PageKind, SoundAsk } from "../../../packages/shell/src/game.ts";
import { HAND, handBus } from "../audio/hand.ts";
import type { HandSound } from "../audio/hand.ts";
import { ROLL } from "../audio/roll.ts";
import { SOUNDS as HERS } from "../audio/sounds.ts";
import type { TrainSound } from "../audio/sounds.ts";
import { art } from "./art.tsx";
import { bedAt, bedsAhead, bedsUnder, songAt } from "./beds.ts";
import { kindOf, stoodStill } from "./going.ts";
import { INTRO } from "./intro.ts";
import { punched } from "./lesson.ts";
import type { LtEvent, Model, Shape } from "./shape.tsx";
import { COMES, FALLS_HOME_MS, ZONE } from "./shape.tsx";
import { bedHand, hasMusic } from "./heard-now.ts";
import { encounterOf } from "./table.tsx";
import { FILES } from "./song-files.gen.ts";
import { SONGS as CUTS } from "./songs.gen.ts";
import { paintingsHere } from "./telling.ts";
import { CHART_TURNS, hand, hearsThePage } from "./touch.ts";
import { songsOf } from "./tune.ts";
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

const SONGS: Songs = Object.fromEntries(Object.entries(CUTS).map(([name, cuts]) => [name, { files: FILES[name as keyof typeof CUTS], cuts }]));
const tune = songsOf(Math.random);
/** The song that is heard or about to be, and what has it make way for the page's. */
let plays: string | null = null, turns: ((how: Turn) => void) | null = null;

/** The longest the page's first song waits for pictures, ms: one may never come. */
const WAITS_MS = 12_000;
/** What has the line before it: on a slow one the paintings of the opening, and what the page shows. */
async function picturesHere(): Promise<void> {
  if (slowLine()) await paintingsHere(INTRO.screens!.flatMap((s) => filesOf(art, s.picture)));
  await quiet();
}
/** The next place's song comes while the line is idle. */
const looksAhead = songAhead(() => (!hasMusic() || sparing() || plays === null ? null : SONGS[tune.soon()]!.files));
const songs = songsBed(SONGS, {
  begins: (through) => (plays = tune.begins(through)),
  from: tune.from,
  next: tune.next,
  onTurn: (told) => void (turns = told),
  waits: async () => void (plays === null && (await Promise.race([picturesHere(), new Promise((on) => setTimeout(on, WAITS_MS))]))),
  silent: () => !hasMusic(),
  began: () => void looksAhead(),
});

/** How fast a song goes as a fight opens, and as she drives on from one, s. */
const GOES = { fight: 0.6, on: 1.2 } as const;
/** Where the songs stood as the page's run was last read (`at`); before a run, nowhere. */
const NOWHERE: ReturnType<typeof songAt> = { fight: null, boss: null, lost: false, nears: null, comes: 0 };
let stands = NOWHERE;
/** The page's song comes in place of the one before it. */
function songOn(page: PageKind): void {
  const wants = tune.hears({ page, ...stands });
  if (wants !== null && wants !== plays) turns?.(page === "fight" ? { goes: GOES.fight, after: stands.comes / 1000 } : { goes: GOES.on });
  if (plays !== null) void looksAhead();
}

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
 * yard is; a chart with its song on it is no louder than the fight it leads to.
 */
const GAIN = { master: 5.8, music: -8 } as const;
/** How far wheels and music stand down for a train that is lost, dB: out of hearing. */
const HUSHED = 60;

export const audio: GameAudio<Shape> = {
  sounds: SOUNDS,
  beds: { ...ROLL, songs },
  mix: { gain: GAIN },
  early: true,
  at: (o, m) => {
    if (m !== undefined) stands = songAt(o, m);
    return bedAt(o);
  },
  bed: (page, at) => {
    if (at.act === null) stands = NOWHERE;
    songOn(page);
    return bedsUnder(page, at);
  },
  soon: bedsAhead,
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
  over: (from, to, _, m) => hers.over(from, to, m),
  model: (from, to) => [hers.model(from, to) ?? [], modelSound(from, to)].flat(),
};
