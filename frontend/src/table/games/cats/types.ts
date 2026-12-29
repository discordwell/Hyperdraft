/** The board of Cats as the server sends it (`src/table/games/cats.py`). */
import type { Board } from '../../types';
import type { Bets } from './bets';

export type Who = 'you' | 'foe';
export const PLACES = ['couch', 'sunbeam', 'bowl'] as const;
export type PlaceName = (typeof PLACES)[number];
export type Breed = 'sleek' | 'fluffy' | 'scrappy' | 'sneaky';
/** A part of a cat's number: what it comes from, and how much. */
export type Part = [string, number];

export interface CatCard {
  name: string;
  /** `cat` has a number and a breed; `head` is the head of a house; `place` is one of its three places, its points or the hedge, its number in its name; `sign` is one of the table.
   *  What a sign says stands here once, for whoever points at it or at its number (`useSaid`, Signs.tsx). */
  kind: 'cat' | 'head' | 'place' | 'sign';
  key: string;
  text: string;
  /** Of a cat and a head: `text` with a sign before the words it stands for, "{plate:+4}4 points" (Marks.tsx). "You" is who reads: of a cat that works for the other house it is told the other way round. */
  says?: string;
  number: number;
  breed: Breed;
  breed_text: string;
  flavor: string;
  [key: string]: unknown;
}

export interface House extends Record<PlaceName, string[]> {
  head: { key: string; name: string; text: string };
  hand: string[];
  hand_size: number;
  library: number;
  /** How many cats of its basket still come to its hand. */
  comes: number;
  /** Who stays in your basket to the end, with its number, by the alphabet; empty while cats still come out of it, and for theirs. */
  stays: [key: string, number: number][];
  counts: Record<PlaceName, number>;
  /** Where a cat this house may still play would trade all that lies there (Princess Mayhem), if she were led now and won. */
  trades_at?: PlaceName[];
  /** By where they come from; `more` lies nowhere: what cats did, and what they are worth by being there. They add up to `score`. */
  points: Record<PlaceName | 'more', number>;
  better: number;
  couch_better: number;
  sun_each: number;
  bowl_each: number;
  holds: number;
  sick: boolean;
  next: number;
  score: number;
  [key: string]: unknown;
}

export interface Trick {
  by: Who;
  place: PlaceName | null;
  lead: string | null;
  covered: boolean;
  blanket: boolean;
  number: number | null;
  smaller_wins: boolean | null;
  parts?: Part[];
  answer?: string;
  answer_number?: number;
  answer_parts?: Part[];
  winner?: Who;
  why?: 'bigger' | 'smaller' | 'tie' | 'power';
}

/** What a cat of your hand is worth now: as a lead at each place, or as an answer to theirs. */
export interface Mark extends Partial<Record<PlaceName, number>> {
  number?: number | null;
  against?: number | null;
  wins?: boolean | null;
  why?: Trick['why'] | null;
  parts?: Part[];
}

export interface CatsBoard extends Board {
  /** What the one that won asks of you, "Send one away?"; null while nothing is asked. */
  wants?: string | null;
  rounds: number;
  phase: 'lead' | 'answer' | 'place' | 'choose' | 'over';
  leader: Who;
  you: House;
  foe: House;
  trick: Trick | null;
  marks: Record<string, Mark>;
  /** The number of each cat of their hand that you can see, by place. */
  known?: Record<string, Mark>;
  /** What each cat in your hand may meet and bring, while that is not certain; empty in a look ahead. */
  bets: Bets;
  gone: string[];
  cards: Record<string, CatCard>;
}
