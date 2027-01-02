// A sound the page asks for at a moment of its own drawing, which no step and no press tells: a board's flaps turn as they
// are seen to. Only what is still to be seen is ever asked for, so what a press ends says nothing afterwards.

import type { BedHand, SoundAsk } from "../../../packages/shell/src/game.ts";

let hand: BedHand | null = null;

/** The shell's word on what plays (`GameAudio.bedHand`). */
export const bedHand = (h: BedHand): void => void (hand = h);

/** Heard now, where the page has a sound at all. */
export const sounds = (a: SoundAsk): void => hand?.play(a);

/** Whether the player has the music on. */
export const hasMusic = (): boolean => hand?.music() === true;
