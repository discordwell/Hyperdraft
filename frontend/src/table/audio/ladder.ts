/**
 * How loud a sound is follows from what it tells the player: one ladder for all games. A voice names its rung (`level: 'blow'`), and a new
 * sound finds its own by the words here. `node hear.mjs <game>` says which voices stand beside their rung, and with a film of a match
 * (`--film film.json`) how loud each was as it was played and what drowned it.
 */
import type { FrameVoice } from './types';

/** From what matters most to what is hardly there. One is 1.25 dB (`player.ts`), 0 the loudest there is. What is heard a hundred times
 * stands low and has three takes. */
export const LADDER = {
  ends: 0, //        the blow that ends the match
  kills: -1.5, //    somebody dies, is won or lost for good
  great: -2.5, //    what a deck was built for; a great blow; what falls on the person; the last page
  prize: -3.5, //    what the match is counted in: a point, a prize, a candle
  blow: -4.5, //     a common blow
  yours: -6, //      your turn begins
  light: -6.5, //    a blow that hardly hurts, or is stopped
  theirs: -7, //     their turn begins
  shown: -8, //      a card of theirs is held up; somebody comes to the table
  works: -9, //      a card does what it says: heals, wakes, freezes, pays; you end your turn
  played: -10, //    a card is laid down
  drawn: -11.5, //   a card comes to a hand; one that is refused
  way: -12.5, //     what leads up to something louder: a swing, a chain that runs, a light that flies
  lifted: -13.5, //  a card is taken up, let go, put back
  press: -14.5, //   a button; the place a held card would go to
  stirs: -17, //     something moves by itself, and nobody has to know
  pointer: -20, //   the pointer comes onto a card
} as const;
export type Rung = keyof typeof LADDER;

/** What the frame's own voices tell, in every game. */
export const TELLS: Record<FrameVoice, Rung> = {
  press: 'press', over: 'pointer', lift: 'lifted', aim: 'press', drop: 'lifted', back: 'lifted', refuse: 'drawn',
  play: 'way', down: 'played', draw: 'drawn', hit: 'blow', graze: 'light', slam: 'great', hurt: 'great', blocked: 'light', block: 'works', heal: 'works', fall: 'kills',
  end: 'works', turn: 'yours', theirs: 'theirs', dealt: 'drawn', deal: 'drawn', begin: 'great', win: 'great', loss: 'great',
  learnt: 'works',
};

/** What only goes with something else: under a louder sound it may be lost. */
export const GOES_WITH: ReadonlySet<Rung> = new Set(['way', 'press', 'stirs', 'pointer']);

export const levelOf = (level: Rung | number): number => (typeof level === 'number' ? level : LADDER[level]);
