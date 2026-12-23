/**
 * The nine sounds of every card game, and the one switch over them. Nothing is loaded or heard before the person's first
 * press (browsers ask for that), and one kind is never heard twice at once. `sounds/CREDITS.md` says where they come from.
 */
import { read, write } from './memory';

const files = import.meta.glob<string>('./sounds/*.mp3', { eager: true, query: '?url', import: 'default' });
export const SOUNDS = ['draw', 'play', 'hit', 'blocked', 'block', 'fall', 'end', 'win', 'loss'] as const;
export type Sound = (typeof SOUNDS)[number];

const KEPT = 'hyperdraft:table:sound';
/** How loud the other side's moves are, beside yours. */
const THEIRS = 0.45;

interface Clip {
  buffer: AudioBuffer;
  /** Where in it the sound begins: a decoder leaves some silence before it. */
  from: number;
}
let context: AudioContext | null = null;
const clips = new Map<Sound, Clip>();
const until = new Map<Sound, number>();

export const soundOn = (): boolean => read(KEPT, true);
export function switchSound(on: boolean): void {
  write(KEPT, on);
  if (on) wake();
  else void context?.suspend();
}

async function load(into: AudioContext, sound: Sound): Promise<void> {
  const buffer = await into.decodeAudioData(await (await fetch(files[`./sounds/${sound}.mp3`])).arrayBuffer());
  const first = buffer.getChannelData(0).findIndex((x) => Math.abs(x) > 0.002);
  clips.set(sound, { buffer, from: Math.max(0, first) / buffer.sampleRate });
}

function wake(): void {
  if (!soundOn() || typeof AudioContext === 'undefined') return;
  if (!context) {
    const made = context = new AudioContext();
    for (const sound of SOUNDS) load(made, sound).catch(() => {}); // a sound that did not come is not heard
  }
  if (context.state !== 'running') context.resume().catch(() => {});
}

const PRESSES = ['pointerdown', 'pointerup', 'touchend', 'keydown'] as const;
/** From now on the person's next press lets the sounds be heard; one on the way here counts. Gives back how to stop. */
export function listen(): () => void {
  if (navigator.userActivation?.hasBeenActive) wake();
  for (const press of PRESSES) window.addEventListener(press, wake, true);
  return () => {
    for (const press of PRESSES) window.removeEventListener(press, wake, true);
  };
}

/** Plays a sound, `after` so many seconds. */
export function play(sound: Sound, { theirs = false, after = 0 } = {}): void {
  const clip = clips.get(sound);
  if (!clip || context?.state !== 'running') return;
  const at = context.currentTime + after;
  if (at < (until.get(sound) ?? 0)) return;
  until.set(sound, at + clip.buffer.duration - clip.from);
  const source = context.createBufferSource();
  const loud = context.createGain();
  source.buffer = clip.buffer;
  loud.gain.value = theirs ? THEIRS : 1;
  source.connect(loud).connect(context.destination);
  source.start(at, clip.from);
}
