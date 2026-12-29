/**
 * What the rest of the client says to its sound, and nothing heavy: this file is in the first page. The context is made in the
 * person's first press (browsers ask for that) and stays from page to page; what draws and plays comes then, and a game's own
 * sounds (`games/<id>/sound.ts`) when its page opens.
 */
import { read, write } from '../memory';
import type { Player } from './player';
import { PASSING, type Cue, type FrameVoice, type Palette, type Place } from './types';

export type { Rung } from './ladder';
export type { Cue, FrameVoice, Instrument, Moment, Music, Note, Palette, Place, Room, Voice } from './types';

const own = import.meta.glob<{ default: unknown }>('../games/*/sound.ts');

const KEPT = 'hyperdraft:table:sound';
const KEPT_PLACE = 'hyperdraft:table:place';
const KEPT_MUSIC = 'hyperdraft:table:music';
export type PlaceLoud = 'off' | 'quiet' | 'made';
export const PLACE_LOUD: Record<PlaceLoud, number> = { off: 0, quiet: 0.5, made: 1 };

let context: AudioContext | null = null;
let player: Player | null = null;
/** The page the person is on: its game's sounds, once they are there, and where in it. */
let here: { game: string; at: Place } | null = null;
let palette: { game: string; sounds: Palette | null } | null = null;

export const soundOn = (): boolean => read(KEPT, true);
const switched = new Set<() => void>();
/** `tell` is called when somebody turns the sound on or off. */
export function onSwitch(tell: () => void): () => void {
  switched.add(tell);
  return () => switched.delete(tell);
}
export function switchSound(on: boolean): void {
  write(KEPT, on);
  switched.forEach((tell) => tell());
  if (on) wake();
  else void context?.suspend();
}
export const placeLoud = (): PlaceLoud => {
  const kept = read<string>(KEPT_PLACE, 'made');
  return kept in PLACE_LOUD ? (kept as PlaceLoud) : 'made';
};
export function setPlaceLoud(loud: PlaceLoud): void {
  write(KEPT_PLACE, loud);
  player?.setPlace(PLACE_LOUD[loud]);
}

/** How loud the music is where it was never moved (`MADE`, `band.ts`): there it stands as it was made. */
const MUSIC_MADE = 0.7;
/** The music of every game that has one, 0 to 1. */
export const musicLoud = (): number => {
  const kept = read<unknown>(KEPT_MUSIC, MUSIC_MADE);
  return typeof kept === 'number' && kept >= 0 && kept <= 1 ? kept : MUSIC_MADE;
};
export function setMusicLoud(loud: number): void {
  write(KEPT_MUSIC, loud);
  player?.setMusic(loud);
}

type Made = [typeof import('./player'), typeof import('./common')];
let made: Made | null = null;
let coming: Promise<void> | null = null;
function contextOf(): AudioContext {
  if (context) return context;
  const { audioSession } = navigator as { audioSession?: { type: string } };
  if (audioSession) audioSession.type = 'playback'; // an iPhone whose ringer is off plays a game's sound all the same, as it does the roguelikes'
  return (context = new AudioContext({ latencyHint: 'interactive' }));
}
/** What draws and plays, fetched when the page stands, and a context that is not running yet: making one takes a moment, which
 * the first press would have to wait for. Nothing is drawn. */
const bring = (): Promise<void> => (coming ??= Promise.all([import('./player'), import('./common')]).then((all) => {
  made = all;
  if (soundOn() && typeof AudioContext !== 'undefined') contextOf();
}, () => {
  coming = null; // the next press asks again
}));

/** In a press: only there may a context run. */
function wake(): void {
  if (!soundOn() || typeof AudioContext === 'undefined' || document.hidden) return;
  const context = contextOf();
  if (context.state !== 'running') context.resume().then(() => player?.settleOwed(), () => {});
  if (player) return;
  if (made) begin();
  else void bring().then(() => made && !player && begin());
}

function begin(): void {
  const [{ Player }, { common }] = made!;
  player = new Player(context!, common, PLACE_LOUD[placeLoud()], musicLoud());
  settle();
}

const PRESSES = ['pointerdown', 'pointerup', 'touchend', 'keydown'] as const;
/** What gives way under a press and says so; a card or a thing on the board has sounds of its own, and so has a pile that opens. */
const GIVES = ':is(.shelf, .t-table) :is(a, button, label)';
/** What a pointer may come onto outside a hand: a deck at the door, and what one presses to begin, to end a turn, and on the last page. */
const LIES = ':is(.t-seat-deck, .t-door .t-button, .t-watch, .t-controls .t-button, .t-ending .t-button, .t-end-shade .t-button):not(:disabled)';
let listening = false;
/** From now on the person's next press lets the sounds be heard; one on the way here counts. A hidden page is silent. */
export function listen(): void {
  if (navigator.userActivation?.hasBeenActive) wake();
  if (listening) return;
  listening = true;
  if (soundOn()) {
    if (typeof requestIdleCallback === 'function') requestIdleCallback(() => void bring(), { timeout: 3000 });
    else setTimeout(() => void bring(), 1500);
  }
  for (const press of PRESSES) window.addEventListener(press, wake, true);
  const at = (e: Event, what: string) => (e.target instanceof Element ? e.target.closest(what) : null);
  let began: Element | null = null;
  window.addEventListener('pointerdown', (e) => void (began = at(e, GIVES)), true);
  window.addEventListener('click', (e) => {
    const on = at(e, GIVES);
    if (e.detail > 0 && on !== began) return; // what comes up under the finger is not what was pressed
    if (on && !at(e, '[data-thing], .t-pile[data-look]')) say(on.getAttribute('aria-disabled') === 'true' ? 'refuse' : 'press');
  }, true);
  window.addEventListener('pointerover', (e) => {
    const on = at(e, LIES);
    if (on && e.pointerType === 'mouse' && !(e.relatedTarget instanceof Node && on.contains(e.relatedTarget))) say('over');
  }, true);
  document.addEventListener('visibilitychange', () => {
    if (!context) return;
    if (document.hidden) void context.suspend();
    else wake();
  });
}

let said = 0, passed = 0; // of those that were said, what the pointer made
/** How often something was to be heard, so that one can tell whether anything has been since. */
export const saidSoFar = (): number => said;
/** What waits for its thing to touch the table (`touch`). */
const waiting = new Set<{ touch: string; heard(): void }>();
/** One that slides there by itself lies still after this, s. */
const THERE = 0.3;
/** What did not wait any longer, and when: on a slow page its thing touches the table a moment later, and has been heard. */
const early = new Map<string, number>();
/** The thing with this id touches the table now. True: something waited for that, and is heard now or has been just before. */
export function touched(id: string): boolean {
  let heard = performance.now() - (early.get(id) ?? -Infinity) < 1000;
  early.delete(id);
  for (const one of waiting) {
    if (one.touch !== id) continue;
    one.heard();
    heard = true;
  }
  return heard;
}

/** Lets a sound be heard: a voice of the game whose page this is, or one of the frame's. What is not there in time is not heard.
 * `picture`: however soon it is, it counts from the first picture of what is set moving now. */
export function say(voice: FrameVoice | (string & {}), { theirs = false, touch, picture = false, ...cue }: Omit<Cue, 'voice'> & { theirs?: boolean; picture?: boolean } = {}): void {
  if (touch) {
    const one = { touch, heard() {
      clearTimeout(late);
      if (waiting.delete(one)) say(voice, { ...cue, after: 0, theirs });
    } };
    const late = setTimeout(() => {
      early.set(touch, performance.now());
      one.heard();
    }, (cue.after ?? THERE) * 1000);
    waiting.add(one);
    return;
  }
  said++;
  if (PASSING.has(voice)) passed++;
  if (!soundOn() || document.hidden) return;
  if (!picture && (cue.after ?? 0) < SOON) player?.play({ voice, ...cue }, theirs);
  else fromItsPicture(cue.after ?? 0, (after) => player?.play({ voice, ...cue, after }, theirs));
}

const ASK_MS = 60, STILL_MS = 260, WAITS_MS = 3200;
/** Lets a voice be heard when all that has been said is over and nothing new comes for a moment; after three seconds of other sounds it has
 * missed its time. Returns how to call it off. */
export function sayAfterAll(voice: FrameVoice): () => void {
  const until = performance.now() + WAITS_MS;
  let had = said - passed, still = performance.now(), timer: ReturnType<typeof setTimeout>;
  const ask = () => {
    const now = performance.now();
    if (said - passed !== had || waiting.size || player?.rings()) [had, still] = [said - passed, now];
    if (now - still >= STILL_MS) say(voice);
    else if (now < until) timer = setTimeout(ask, ASK_MS);
  };
  timer = setTimeout(ask, ASK_MS);
  return () => clearTimeout(timer);
}

/** It will be said in a moment: it is drawn by then, however short the person has been here. */
export function ahead(voice: FrameVoice | (string & {})): void {
  if (soundOn()) player?.ahead(voice);
}

/** What is to be heard sooner than this is not worth waiting for a picture, s. */
const SOON = 0.06;
const FRAME_MS = 17;
/** What is set moving now begins with the next picture the browser draws, and where there is much to draw that is a while away.
 * What is heard later is counted from there too, or a blow would be heard before it is seen to land. */
function fromItsPicture(after: number, then: (after: number) => void): void {
  requestAnimationFrame(() => {
    const first = performance.now();
    requestAnimationFrame(() => {
      const now = performance.now(), began = Math.max(first, now - FRAME_MS); // the second waits until the first is drawn
      then(Math.max(0, after - (now - began) / 1000));
    });
  });
}

/** The sounds of the game whose page this is; null while they are not there, or when it has none. */
export const soundsOf = (game: string): Palette | null => (palette?.game === game ? palette.sounds : null);

const awaited = new Set<() => void>();
/** `tell` is called when the sounds of a game have come, which is after its page stands. */
export function onSounds(tell: () => void): () => void {
  awaited.add(tell);
  return () => awaited.delete(tell);
}

function settle(): void {
  if (!player) return;
  const sounds = here && soundsOf(here.game);
  const rooms = (at: Place): string[] => {
    try {
      return sounds?.room(at) ?? [];
    } catch {
      return []; // a board it did not expect
    }
  };
  player.enter(sounds, here ? rooms(here.at) : [], here && !rests ? here.at : null);
}

let rests = false;
/** The wiki lies over the page, and the switch with it: the music falls silent, and comes again as the page does. */
export function restMusic(on: boolean): void {
  if (rests === on) return;
  rests = on;
  settle();
}

/** The person is at a game's page, or at another place in it. */
export function enter(game: string, at: Place): void {
  here = { game, at };
  if (palette?.game === game) return settle();
  palette = { game, sounds: null };
  const load = own[`../games/${game}/sound.ts`];
  load?.().then((made) => {
    if (palette?.game !== game) return;
    palette.sounds = made.default as Palette;
    settle();
    awaited.forEach((tell) => tell());
  }, () => {}); // it sounds as the frame does
  settle();
}

const BETWEEN_MS = 2500;
/** The person has left it. From one page of a game to the next its rooms go on. */
export function leave(game: string): void {
  const left = here;
  setTimeout(() => {
    if (here !== left || here?.game !== game) return;
    here = null;
    settle();
  }, BETWEEN_MS);
}
