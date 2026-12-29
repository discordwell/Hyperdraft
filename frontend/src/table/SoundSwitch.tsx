/** One switch for all that is heard in the card games, music and all. Wherever music plays it is in sight (the owner, 2026-12-27: "if you're adding sound, it needs to have a mute button"). */
import { useSyncExternalStore } from 'react';
import { onSounds, onSwitch, soundOn, soundsOf, switchSound } from './audio';
import { SoundSign } from './kit/icons';

export const useSoundOn = (): boolean => useSyncExternalStore(onSwitch, soundOn);
/** Whether this game has a music, once its sounds have come. */
export const useHasMusic = (game: string): boolean => useSyncExternalStore(onSounds, () => !!soundsOf(game)?.music);

export function SoundSwitch() {
  const on = useSoundOn();
  return <button type="button" className="t-icon" role="switch" aria-checked={on} aria-label="Sound" title={on ? 'Sound is on' : 'Sound is off'} onClick={() => switchSound(!on)}><SoundSign off={!on} /></button>;
}

/** For the pages beside the match (the door, a draft, the road): there where the game has a music. */
export const MuteHere = ({ game }: { game: string }) => (useHasMusic(game) ? <SoundSwitch /> : null);
