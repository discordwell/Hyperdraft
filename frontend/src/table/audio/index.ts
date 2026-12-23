/**
 * What the rest of the client says to its sound, and nothing heavy: this file is in the first page. The context is made in the
 * person's first press (browsers ask for that) and stays from page to page; what draws and plays comes then, and a game's own
 * sounds (`games/<id>/sound.ts`) when its page opens.
 */
import { read, write } from '../memory';
import type { Player } from './player';
import type { Cue, FrameVoice, Palette, Place } from './types';

export type { Cue, FrameVoice, Moment, Palette, Place, Room, Voice } from './types';

const own = import.meta.glob<{ default: unknown }>('../games/*/sound.ts');

const KEPT = 'hyperdraft:table:sound';
const KEPT_PLACE = 'hyperdraft:table:place';
export type PlaceLoud = 'off' | 'quiet' | 'made';
export const PLACE_LOUD: Record<PlaceLoud, number> = { off: 0, quiet: 0.4, made: 1 };

let context: AudioContext | null = null;
let player: Player | null = null;
let coming = false;
/** The page the person is on: its game's sounds, once they are there, and where in it. */
let here: { game: string; at: Place } | null = null;
let palette: { game: string; sounds: Palette | null } | null = null;

export const soundOn = (): boolean => read(KEPT, true);
export function switchSound(on: boolean): void {
  write(KEPT, on);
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

function wake(): void {
  if (!soundOn() || typeof AudioContext === 'undefined' || document.hidden) return;
  context ??= new AudioContext({ latencyHint: 'interactive' });
  if (context.state !== 'running') context.resume().catch(() => {});
  if (player || coming) return;
  coming = true;
  const into = context;
  Promise.all([import('./player'), import('./common')]).then(([{ Player }, { common }]) => {
    player = new Player(into, common, PLACE_LOUD[placeLoud()]);
    settle();
  }, () => {
    coming = false; // the next press asks again
  });
}

const PRESSES = ['pointerdown', 'pointerup', 'touchend', 'keydown'] as const;
let listening = false;
/** From now on the person's next press lets the sounds be heard; one on the way here counts. A hidden page is silent. */
export function listen(): void {
  if (navigator.userActivation?.hasBeenActive) wake();
  if (listening) return;
  listening = true;
  for (const press of PRESSES) window.addEventListener(press, wake, true);
  document.addEventListener('visibilitychange', () => {
    if (!context) return;
    if (document.hidden) void context.suspend();
    else wake();
  });
}

/** Lets a sound be heard: a voice of the game whose page this is, or one of the frame's. False when it is not there (yet). */
export function say(voice: FrameVoice | (string & {}), { theirs = false, ...cue }: Omit<Cue, 'voice'> & { theirs?: boolean } = {}): boolean {
  if (!player || context?.state !== 'running') return false;
  return player.play({ voice, ...cue }, theirs);
}

/** The sounds of the game whose page this is; null while they are not there, or when it has none. */
export const soundsOf = (game: string): Palette | null => (palette?.game === game ? palette.sounds : null);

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
  player.enter(sounds, here ? rooms(here.at) : []);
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
