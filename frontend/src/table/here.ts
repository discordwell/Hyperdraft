/** What a board knows of the match and of the hand over it: `usePlay()`, filled in by `PlayProvider` (`play.tsx`). */
import { createContext, useContext, type MutableRefObject } from 'react';
import type { GameModule, Laying } from './module';
import type { Board, Move } from './types';
import type { Table } from './useTable';
import type { Change, Fate, Shown } from './kit/compare';
import type { Hold, Question, Spot, Standing } from './kit/acting';

export interface Preview {
  move: Move;
  board: Board;
  sure: boolean;
  /** It wins the match. */
  wins?: boolean;
  change: (path: string) => Change | null;
  fate: (id: string) => Fate | null;
}

export type Grip = 'drag' | 'click' | 'tap';
/** The last press on the page: where, when, on which button's word, by a finger or not, and the how manyth it was. */
export interface Pressed { x: number; y: number; at?: number; word?: string; touch?: boolean; n?: number }

export interface Look {
  /** The card's; a sign, which is no card, has none (''), and says of itself what it means (`kit/signs.ts`). */
  id: string;
  /** It stays until sent away, and its words can be hovered. */
  pinned: boolean;
  /** What it stands beside. Default: the thing of this id. */
  at?: HTMLElement;
  /** The sign on it that was pointed at: what that means is told first. */
  on?: Element | null;
}

/** Where a note stands that is about what the pointer just did. */
export const POINTER = 'pointer';
export const NOT_YET = 'Your last move is not over yet';
/** A card let go on the table while they only answer that move. */
export const AFTER_THIS = 'It is played after this';
/** Why a move was not made that would lose you the match: one press on "Pay 3 life" at 3 life was the end of it, and there is no undo
 * after the end (Magic, 2026-12-24). The same again is made. */
export const LOSES = 'Once more';
/** px a thing let go beside what it can be aimed at still finds it: a fingertip, or the gap between two units. */
export const NEAR = { finger: 34, mouse: 14 };

export interface Note {
  words: string;
  /** The element it stands at, by key, or `POINTER`; none: over the board. */
  at: string | null;
  n: number;
  /** It asks for a press, and stands as long as the card waits for it. */
  asks?: boolean;
}

export interface Play<B extends Board = Board> {
  game: GameModule;
  table: Table<B>;
  board: B;
  hold: Hold | null;
  /** How it is held: under a pressed pointer; picked up by a click and following the mouse; or lifted by a finger or a key. */
  by: Grip | null;
  /** It has been let go and the server has not answered yet. */
  sent: boolean;
  /** What is held goes along with the pointer; or it stays where it lies and is aimed at things. Neither: it is only lifted. */
  carried: boolean;
  points: boolean;
  asked: Question;
  aim: Spot | null;
  /** The move that letting go now would make. */
  aimed: Move | null;
  /** `aimed` is none that is meant yet: something is still to be chosen, and it only stands for what every way comes to alike. */
  partly?: boolean;
  /** What the move that is looked at would do; let go, what it will do, until that has been seen to happen (`kit/foreseen.ts`). */
  /** `from`: the board it was asked on; another than the one that stands, once its move has been made. */
  preview: (Preview & { from?: Board }) | null;
  /** What is held wins the match there: known before anything is aimed at (a finger that taps an attacker aims at nothing yet). */
  winner?: Move | null;
  /** How long the blow this board has come with is still on its way, in ms: what comes of it is seen then. Null: the board does not
   * follow from the one before (one looks back), and all of it is there at once. */
  lands: number | null;
  /** Several things to do with what is held, or several ways to do it: the person is asked which. */
  ways: Move[] | null;
  /** What is held is drawn as its one use (`GameModule.again`), which this is: pressed again, it is made. */
  again: Move | null;
  /** Things to do with it beside aiming it at what is lit. */
  beside: Move[] | null;
  /** Pointed out as the answer to what is asked, and not given yet: the same again, or the big button, does it. */
  marked: Move | null;
  /** Marked for the move that takes one card of several (`GameModule.gathers`). */
  gathered: ReadonlySet<string>;
  /** The answers laid out for a question that comes again and again (`GameModule.lays`), by the thing each lies on: those that
   * have not been made yet. `laying`: how far that is, null when nothing is asked so; `going`: they are being made. */
  laid: ReadonlyMap<string, number>;
  laying: (Laying & { going: boolean }) | null;
  /** How many fewer than the most of a thing go along with a move (`GameModule.brings`), for as long as it is held. */
  fewer: ReadonlyMap<string, number>;
  takeFewer: (id: string, fewer: number) => void;
  /** Clicks and buttons that still wait for their turn. */
  queued: boolean;
  /** The moves you have made whose steps have not come yet, in order: the one the server has, and those that wait for it. */
  going: readonly Move[];
  /** What a card raised to answer them does now: the big button does it, and so does a second touch where it needs no target. */
  fires: Move | null;
  /** The hand card under the pointer or finger. */
  raised: string | null;
  looking: Look | null;
  /** Where the card stood that was read last: taken up, it comes from there. `left`: when it was let go, and flies home. */
  readAt: MutableRefObject<{ id: string; rect: DOMRect; left?: number } | null>;
  notes: Note | null;
  /** How often what was held has been put back. */
  putBack: number;
  /** The first hand is not down yet, and is there to be looked at first (`GameModule.looksAtHand`): nothing ends a turn, the big button says "Begin". */
  begins: boolean;
  /** The move that was pressed and not made, because it loses the match, by id: its button says so, and a second press makes it. */
  fatal: string | null;
  pointer: MutableRefObject<{ x: number; y: number; touch: boolean }>;
  /** Where it was last pressed down. */
  pressedAt: MutableRefObject<Pressed>;
  /** Where the held card was when the board changed, for it to land from. `hidden`: nobody saw it there (it lay in a deck), and it comes with its back up. */
  landed: MutableRefObject<{ id: string; rect: DOMRect; hidden?: boolean } | null>;

  /** The cards of a zone ("you.minions"), with ghosts of the ones the previewed move would bring. */
  zone: (path: string) => Shown[];
  /** A card by id, also one that only the previewed board has. Undefined: it cannot be known. */
  card: (id: string) => B['cards'][string] | undefined;
  standing: (id: string) => Standing;
  /** Where the held thing (or the choice that is asked for) can go. */
  open: (spot: Spot) => boolean;

  make: (move: Move) => void;
  /** Make the gathered moves one after another, and then this one, if there is one. */
  makeAll: (then?: Move) => void;
  /** Lay one more answer on a thing, or take one back from it; without an id, the last one laid. */
  lay: (id: string | null, back?: boolean) => void;
  /** Make all that is laid. */
  makeLaid: () => void;
  /** Rest on a move's button: it is previewed until null. `was`: only if that is the one rested on, for a button that goes
   * away (a preview may take it off the board while another one is rested on). */
  rest: (move: Move | null, was?: Move) => void;
  drop: () => void;
  /** Say something where it is needed; null takes it away. */
  note: (words: string | null, at?: string | null) => void;
  look: (id: string | null, pinned?: boolean, at?: HTMLElement) => void;

  /** A ref for the element that stands for a key: "thing:<id>", "ghost:<id>", "place:<name>", "theirs:<name>" (a place as
   * the other side's moves call it), "stat:<path>", "zone:<path>". */
  bind: (key: string) => (el: HTMLElement | null) => void;
  el: (key: string) => HTMLElement | null;
  keys: () => string[];
  /** Something on the board stands for this spot. */
  stands: (spot: Spot) => boolean;
}

export const Here = createContext<Play | null>(null);

export function usePlay<B extends Board = Board>(): Play<B> {
  const play = useContext(Here);
  if (!play) throw new Error('A kit component stands outside a match');
  return play as unknown as Play<B>;
}

/** For components that are also drawn where no match is (a face on the door). */
export function useMaybePlay(): Play | null {
  return useContext(Here);
}
