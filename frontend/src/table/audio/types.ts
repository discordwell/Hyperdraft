/** The sounds of a game: `games/<id>/sound.ts`, default export `{ … } satisfies Palette<YourBoard>`. Found and loaded when its page opens. */
import type { Beat, Board, Step } from '../types';
import type { Rung } from './ladder';
import type { Synth } from './synth';

/** One sound: drawn once, offline, before it is needed. */
export interface Voice {
  /** How long is drawn, its ring included. */
  ms: number;
  /** What it tells, by its rung on the one ladder of all games (`ladder.ts`): that is how loud it is heard, by measured loudness and
   * not by what `draw` happens to give. Draw at any loudness; a sharp first moment is rounded off, so that it does not hold the rest
   * down. A number is a height between the rungs, and says nothing. */
  level: Rung | number;
  /** Takes, each with its own seed, so that what is heard often is never twice the same. */
  variants?: 1 | 2 | 3;
  /** In one channel; `pan` of its cue says where it stands. */
  draw(s: Synth): void;
}

/** The sound of a place: a loop without a seam, quiet enough to forget. */
export interface Room {
  /** One round. Rooms of the same length keep step with one another. */
  seconds: number;
  /** Drawn this much longer; what rings past the end is laid over the beginning. `air` and `hum` cross over in it. Default 3. */
  tail?: number;
  /** A room stands at -18 (one hears where one is; 10 dB under what the hand does, 22 under a common blow) to -24 (hardly there, 3 dB less). */
  level: number;
  /** In two channels: `s.from(pan, …)` puts things to the left and right. */
  draw(s: Synth): void;
}

/** `after`: seconds from now; `gain`: dB more or less than its level asks (a big blow, a small one); `pan`: -1 left, 1 right.
 * `touch`: the id of a thing that comes to lie on the table. It is heard as that one touches it (the frame's
 * `t-lands`), in place of `down`; of one that only slides there, `after` seconds from now (0.3 if you do not say). */
export interface Cue {
  voice: string;
  after?: number;
  gain?: number;
  pan?: number;
  /** Semitones higher or lower: blow after blow of one row climbs. */
  pitch?: number;
  touch?: string;
}

/**
 * The sounds the frame makes by itself. A game's voice of the same name takes that sound's place everywhere; every one may be
 * missing. `graze`, `hit` and `slam` are one blow in three weights and `hurt` is what falls on the person: a game that has
 * only `hit` is heard with it in all four, softer and louder. `down` is the frame's own only where `play` is: a game with a `play`
 * of its own says what touching the table sounds like, or it is not heard; and what a game lets be heard itself in that moment
 * takes the place of it. In `dealt` the card slides first, and touches the table 0.05 s into it.
 */
export const FRAME = [
  'press', 'over', 'lift', 'aim', 'drop', 'back', 'refuse', // the hand: a button; the pointer comes onto a card; it is taken up; held over a place that takes it; let go there; it goes home unplayed; it may not
  'play', 'down', 'draw', 'hit', 'graze', 'slam', 'hurt', 'blocked', 'block', 'heal', 'fall', // the table: a card is played, it touches the table (`t-lands`, louder for a heavy one), one is drawn, blows, a blow stopped, a guard put up, life given back, something dies
  'end', 'turn', 'theirs', 'dealt', 'deal', 'begin', 'win', 'loss', // the match: you end your turn, yours begins, theirs begins, one card of the opening hand lies down, the whole hand (of a game that `dealsItself`), the start, the end
  'learnt', // a step of the tutorial is done: the same in every game, and after what the step itself sounds like (`sayAfterAll`)
] as const;
export type FrameVoice = (typeof FRAME)[number];
/** What the pointer makes on its way: nobody waits for its end. */
export const PASSING: ReadonlySet<string> = new Set(['over', 'aim', 'lift']);

/** Where the person is: on the door, between the matches of a draft (`run`), in a match, at its end. */
export type Place<B extends Board = Board> = { page: 'door' | 'run' } | { page: 'match'; board: B } | { page: 'end'; board: B; won: boolean | null };

/** What has just happened: a move begins (`after` is the board it leads to), or the board has changed by a beat of it (`beat` is null when the move itself did it). */
export interface Moment<B extends Board = Board> {
  is: 'move' | 'beat';
  step: Step<B>;
  /** The match, of which it is one: for what sounds other the third time. A test that makes a moment by hand may leave it out. */
  steps?: readonly Step<B>[];
  beat: Beat | null;
  before: B;
  after: B;
  theirs: boolean;
  /** Not made here but told: theirs, and in a match that is watched yours too. Default: `theirs`. */
  told?: boolean;
  /** What the frame would let be heard, by the names above: to add to, `[...m.usual, { voice: 'weld' }]`. */
  usual: Cue[];
}

/** What a music is played on: tones drawn once, ahead, at a few pitches; a note takes the nearest and is played a little higher or lower. */
export interface Instrument {
  /** The pitches it is drawn at, as MIDI counts them (62 is D4), no more than 3 from any it plays. Without: a stroke that has none. */
  drawn?: readonly number[];
  takes?: 1 | 2 | 3;
  /** How long one is, its ring included. */
  seconds: number;
  /** How long it still sounds once a note's `long` is over, s. */
  lets?: number;
  /** How long one that nobody lets go is in the way of another note, s: for the check (`written.ts`). */
  rings?: number;
  /** In one channel, at any loudness: all are brought to the same, and a note's `db` says how they stand to each other. */
  draw(s: Synth, f: number): void;
}

/** `at`: beats from the beginning of its bar, past its end too; `long`: beats until it is let go, else it rings out. */
export interface Note {
  on: string;
  at: number;
  pitch?: number;
  long?: number;
  db?: number;
  pan?: number;
  /** It may rub: that is what it is for. */
  meant?: true;
}

/**
 * The music of a game: a file of its own (`games/<id>/music.ts`), which comes only when it is to be heard. It is written as notes, bar
 * after bar, by the scene the match stands in: a part that belongs to a scene enters with the next bar.
 */
export interface Music<B extends Board = Board, S extends string = string> {
  /** One beat, s, and how many are a bar. */
  beat: number;
  beats: number;
  /** What brings a match of it to `MUSIC` (`band.ts`), dB: `node hear.mjs <game> --music` measures it. */
  gain: number;
  instruments: Record<string, Instrument>;
  /** From the door to the hardest. */
  scenes: readonly S[];
  scene(at: Exclude<Place<B>, { page: 'end' }>): S;
  /** The bars, one after another, never the same twice for another seed. */
  begin(seed: number): { bar(scene: S): Note[] };
  /** From the blow that ends the match it holds; and what is laid with the sound `win` or `loss` of the last page, counted from its first moment. */
  ends: Record<'holds' | 'win' | 'loss', Note[]>;
}

export interface Palette<B extends Board = Board> {
  voices: Record<string, Voice>;
  rooms: Record<string, Room>;
  /** `music: () => import('./music')`. */
  music?: () => Promise<{ default: Music<B> }>;
  /** Which rooms are heard there, together. A room that stays in the list plays on without a break. */
  room(at: Place<B>): string[];
  /** What a move or a beat of it sounds like here. `undefined`: as the frame reads it (`usual`); `null`: nothing. */
  hears?(m: Moment<B>): Cue[] | null | undefined;
}
