/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />
// Only Skating's sound: its own (audio/patches.ts; sounds.ts), each drawn in the page, over the air of the place she is in
// (audio/beds.ts) and the song of that part of the game (tune.ts, song.ts), heard from where she is. What a fight sounds like is laid on
// its beats (heard.ts); here is what a page sounds like as it turns, and a card as it is picked up.

import { LAST_STOP } from "../../../packages/core/src/index.ts";
import { quiet } from "../../../packages/shell/src/art/coming.ts";
import { sparing } from "../../../packages/shell/src/art/ahead.ts";
import { soundsFrom } from "../../../packages/shell/src/audio/shared.ts";
import { SCENE_OVER } from "../../../packages/shell/src/page.ts";
import type { AudioBed, AudioSound, GameAudio, HeardAs, ModelOf, PageKind, SoundAsk, Touch, Touched } from "../../../packages/shell/src/game.ts";
import { AIR, GATE, airOf } from "../audio/beds.ts";
import { MIX } from "../audio/mix.ts";
import type { SkateSound } from "../audio/patches.ts";
import { PATCHES } from "../audio/patches.ts";
import { FIGHTS } from "../content/keys.ts";
import { deathSounds } from "./death.tsx";
import { paintedDeath } from "./deaths.ts";
import { endingSounds } from "./ending-pages.tsx";
import { firstFightHere, waitedForHere } from "./first.ts";
import { goesAt, rodeThere } from "./heard.ts";
import { onSmall } from "./life.ts";
import { storyOn } from "./over.tsx";
import type { Shape, SkateObs } from "./shape.tsx";
import { isUnder, mechOf } from "./shape.tsx";
import { OWN_SOUNDS, droppedSound, offeredSound } from "./sounds.ts";
import { askedOf, pressAnswered } from "./touches.ts";
import { type Songs, fetchAhead, heardWhole, songsBed } from "./song.ts";
import { SONGS as CUTS } from "./songs.gen.ts";
import { type Stands, WHOSE, type Whose, lists } from "./tune.ts";

/** The songs' files by their names: as many of them as are made. */
const MUSIC = import.meta.glob<string>("../../../../art-runs/yard-only-skating/final/music/*.{webm,m4a}", { eager: true, query: "?url", import: "default" });
const fileOf = (name: string): string | undefined => MUSIC[`../../../../art-runs/yard-only-skating/final/music/${name}`];
/** The sound or the music is turned off. */
let silent = false;
/** Whose song is heard; before the first press none is, and none is fetched. `wants`: whose is wanted now, null at a boss's gate. */
let hears: Whose | null = null, wants: Whose | null = null;
/** At a boss's gate the song has stopped, and what is heard at his fight comes in with its strongest bars. */
let gate = false;
/** The story's pictures, her own and all the page shows have the line before it, but not for ever: nobody fetches them for somebody who saves data, or goes on with a run. */
const waits = (): Promise<unknown> => Promise.race([picturesHere(), new Promise((on) => setTimeout(on, 12_000))]);
async function picturesHere(): Promise<void> {
  while (here.act === null && !waitedForHere()) await new Promise((on) => setTimeout(on, 100));
  await quiet();
}
const SONGS: Songs = Object.fromEntries(
  Object.entries(CUTS).flatMap(([name, cuts]) => {
    const webm = fileOf(`${name}.webm`), m4a = fileOf(`${name}.m4a`);
    return webm === undefined || m4a === undefined ? [] : [[name, { files: { webm, m4a }, cuts }]];
  }),
);
const tune = lists({ here: (song) => SONGS[song] !== undefined, chance: Math.random });
const songs: Readonly<Record<string, AudioBed>> = Object.fromEntries(
  Object.keys(SONGS).length === 0 ? [] : WHOSE.map((whose) => [`songs.${whose}`, songsBed(SONGS, { begins: () => tune.begins(whose), next: () => tune.next(whose), onTurn: tune.onTurn, strong: () => gate && !(gate = false), waits, silent: () => silent, began: () => ((hears = whose), void looksAhead()) })]),
);
/** From so far on in an act its fights count as hard ones, of its way. */
const FAR = 0.6;
/** Where she stands, as `at` last saw it, and on what page. */
let stands: Omit<Stands, "page" | "act"> = { stop: null, hard: false, boss: false, nears: null }, here: Stands = { page: "title", act: null, ...stands };
function standsAt(o: SkateObs, gates: boolean): typeof stands {
  const { map } = o.run, rows = (map?.stops ?? []).map((s) => s.row), now = map?.stops.find((s) => s.id === map.at), nexts = (map?.next ?? []).map((id) => map!.stops.find((s) => s.id === id)?.kind);
  const tier = o.screen.view === "encounter" ? FIGHTS[o.screen.case.id.replace(/_/g, "-")]?.tier : undefined;
  return {
    stop: map?.at ?? null,
    hard: tier === "elite" || (now?.row ?? 0) >= FAR * Math.max(1, ...rows),
    boss: gates || tier === "boss",
    nears: tier === "boss" || (now?.kind === LAST_STOP && !gates) ? "act" : nexts.includes(LAST_STOP) ? "boss" : nexts.includes("rest") ? "rest" : null,
  };
}
/** One song comes before it is wanted: once all of the one that is heard is here, on the title her first fight's pictures too, and the page waits for nothing. Where she stands is asked after that. */
let looks: Promise<void> | null = null;
function looksAhead(): Promise<void> {
  return (looks ??= (async () => {
    await heardWhole();
    while (here.act === null && !firstFightHere()) await new Promise((on) => setTimeout(on, 400));
    await quiet();
    looks = null;
    // The song of a place she has just come to has the line first, and asks again once it is heard.
    const song = silent || sparing() || (wants !== null && wants !== hears) ? null : tune.soon(here);
    if (song !== null) fetchAhead(SONGS[song]!.files);
  })());
}

/** A choice or a play taken back, on the page it was made on; another page one goes back to stands there without a sound (the shell's audio/install.ts). */
const TAKEN_BACK: SoundAsk = { sound: "card.back", gain: 4 };

/**
 * Off to the next stop, and into a fight a run is dropped into, her wheels take her there; any other page is one of the
 * zine's, turned. A fight reached by the map has its own roll in and a fight won its own end (heard.ts), and START opens the
 * introduction (`over`).
 */
function turned(from: PageKind, to: PageKind, o: SkateObs | null): SoundAsk | readonly SoundAsk[] | null {
  if (rodeThere()) return null;
  const dropped = droppedSound(from, to, o);
  if (dropped !== null) return dropped;
  if (to === "fight") return from === "ending" || from === "title" ? { sound: "board.push" } : null;
  if (from === "fight" && to === "ending" && o !== null && paintedDeath(o) !== null) return deathSounds;
  return from === "fight" ? null : { sound: from === "run" ? "board.push" : "page.turn" };
}

/** What lies over the page turns: a picture of the introduction or of a scene as a page of the zine; past the last of them she pushes off, and the page goes by with her. */
function overTurned(from: string | null, to: string | null, o: SkateObs | null, m: ModelOf<Shape> | null = null): SoundAsk | readonly SoundAsk[] | null {
  const offered = offeredSound(from, to, o);
  if (offered !== null) return offered;
  if (to !== null) return [{ sound: "page.turn" }, ...(m === null ? [] : endingSounds(storyOn(m, to)))];
  return from !== null && (from.startsWith("intro:") || from.startsWith(SCENE_OVER)) ? { sound: "board.push" } : null;
}

/** What changes on the page that no step tells and no hand is on: a play taken back, the map, the deck or the rules opened over the page and closed. */
function changed(from: ModelOf<Shape>, to: ModelOf<Shape>): SoundAsk | null {
  const was = from.shell, is = to.shell;
  goesAt(is.settings.speed);
  silent = !is.settings.sound || is.settings.music === 0;
  if (is.busy) return null;
  if (was.drawer !== is.drawer) return { sound: "page.turn", ...(is.drawer === null ? { rate: 0.88, gain: -3 } : {}) };
  return is.back === true && from.shown !== to.shown ? TAKEN_BACK : null;
}

/** A hand of cards run over is not a rattle: a fingertip is heard again this long after the last, ms. */
const TOUCHES = 60;
let touchedAt = -Infinity;

/** The player's own hand: a fingertip on a card or a control, a card picked up and put back, a control pressed, and one that will not go. */
function handled(what: Touch, on: Touched): SoundAsk | null {
  const own = askedOf(on);
  if (own !== null) return own;
  switch (what) {
    case "over": {
      const now = performance.now();
      if (now - touchedAt < TOUCHES) return null;
      touchedAt = now;
      return { sound: "card.over", ...(on.kind === "card" ? {} : { rate: 0.8, gain: -6 }) };
    }
    case "down":
      return null;
    case "press":
      if (pressAnswered()) return null;
      // One pressed that is not in her hand is picked up to be looked at, or taken.
      return { sound: on.kind === "card" ? "card.lift" : "ui.press" };
    case "lift":
      return { sound: "card.lift" };
    case "back":
      return { sound: "card.back" };
    case "refused":
      return { sound: "ui.no" };
  }
}

/** What the first minute asks for, in its order: the sounds are drawn one after another from the first press on. */
const FIRST: readonly SkateSound[] = ["page.turn", "ui.press", "card.over", "board.push", "card.draw", "card.lift", "card.play", "line.note", "board.pop", "board.down", "board.roll", "card.back", "trick.flip", "trick.spin", "trick.grind", "trick.hands", "block.up", "card.slide", "foes.boots", "foe.comes.1", "foe.swing.1", "foe.comes.2", "foe.swing.2", "foe.step.man", "her.hurt.1", "her.block.1", "land.breath"];
const drawn = soundsFrom(PATCHES);
/** What her hand on the page makes is the interface's, which the shell draws before the first press; it stands so much lower as a bus. */
const HAND = ["ui.press", "ui.no", "page.turn", "card.over", "card.lift", "card.back"] as const satisfies readonly SkateSound[];
const UNDER = 16;
const sounds = { ...drawn, ...Object.fromEntries(HAND.map((id): [string, AudioSound] => [id, { ...drawn[id], bus: "ui", level: drawn[id].level + UNDER }])), ...OWN_SOUNDS };

/** She taps her tail down (life.ts). */
const TAIL: SoundAsk = { sound: "board.down", gain: -13, rate: 1.12 };

/** Out on the road, at a Shop, a Stash or a Rest the song comes out of a small radio somebody has standing there. */
const RADIO: HeardAs = { from: 300, to: 2500, gain: -2 };
/** The pages that hear it as it is: hers, and before and after a run. */
const OPEN: readonly PageKind[] = ["title", "newRun", "fight", "ending"];

/** She is at a boss's gate: no other way leads on from where she stands, or he is riding in and nothing is dealt yet. */
function atGate(o: SkateObs): boolean {
  const v = o.screen;
  if (v.view === "encounter") return FIGHTS[v.case.id.replace(/_/g, "-")]?.tier === "boss" && v.turn <= 1 && v.hand.length === 0 && v.discard.length === 0 && (mechOf(o)?.line.cards.length ?? 0) === 0;
  const map = o.run.map;
  return map !== undefined && map.next.length > 0 && map.next.every((id) => map.stops.find((s) => s.id === id)?.kind === LAST_STOP);
}

export const audio: GameAudio<Shape> = {
  sounds: { ...Object.fromEntries(FIRST.map((id) => [id, sounds[id]!])), ...sounds },
  beds: { ...AIR, ...GATE, ...songs },
  // `part`: below the city's streets, where the act's own air does not reach.
  at: (o) => {
    const gates = atGate(o);
    stands = standsAt(o, gates);
    return { act: o.run.act, boss: gates, part: isUnder(o) || (o.screen.view === "encounter" && FIGHTS[o.screen.case.id.replace(/_/g, "-")]?.under === true) ? 1 : 0 };
  },
  // `boss`: at his gate the song has stopped, and his own comes in with its strongest bars as he is there.
  bed: (page, at) => {
    gate ||= at.boss;
    const was = here, whose = tune.hears((here = { page, act: at.act, ...stands }));
    wants = at.boss ? null : whose;
    if (hears !== null && (was.page !== page || was.act !== at.act || was.stop !== here.stop)) void looksAhead();
    return [airOf(at.act, at.part === 1), ...(at.boss ? ["drum.gate"] : whose === null ? [] : [`songs.${whose}`])];
  },
  soon: () => ["drum.gate"],
  heard: (page, at) => (at.boss || OPEN.includes(page) ? null : RADIO),
  mix: MIX,
  byItself: (play, now) => void onSmall(() => {
    const { page, busy } = now();
    if (!busy && page === "fight") play(TAIL);
  }),
  page: turned,
  over: overTurned,
  model: changed,
  touch: handled,
  blow: { sound: "land.hit.2" },
  early: true,
};
