/** What `src/table/games/depths.py` says of a match, as far as the page draws it. */
import type { Board, Who } from '../../types';

export type Depth = 0 | 1 | 2 | 3 | 4;
export const DEPTHS = [0, 1, 2, 3, 4] as const;
export const DEPTH_NAMES = ['Surface', 'Periscope', 'Mid', 'Deep', 'Crush'] as const;

/** The hull of every boat that a shot leaves with another than it has now, whatever took it: 0 for one that sinks. */
export type HullLeft = Record<string, number>;

/** What comes of it when a boat steps into a torpedo's way: what it takes, and what it gives back. */
export interface Answer {
  takes: number;
  back: number;
  hull_left: HullLeft;
}

/** What one of my boats would do to an enemy it can aim at. */
export interface Aim {
  damage: number;
  loss: number;
  /** If nobody steps in. */
  hull_left: HullLeft;
  /** Boats of theirs in the torpedo's way that may take it instead; null for a dark shape, which may be anything. */
  guards: Record<string, Answer | null>;
}

export interface Next {
  /** Damage to the other side's Flagship; `most`: as much where a dark shape may be a boat or a mine. */
  hits?: number;
  most?: number;
  /** Power it gains. */
  power?: number;
  /** Boats it launches. */
  boats?: number;
  /** Damage of a mine to a boat at its depth. */
  mine?: number;
}

export interface Card {
  name: string;
  kind: 'boat' | 'order' | 'standing' | 'mine' | 'dark';
  art?: string;
  text?: string;
  across?: string; // on a card of theirs: its words turned to whoever reads them (`kit/sides.ts`)
  keys?: string[];
  power?: number;
  hull?: number;
  top?: number;
  floor?: number;
  torpedoes?: number;
  sonar?: number;
  /** In a hand: Torpedoes and Sonar. */
  price?: [number, number];
  /** Of a boat in a hand: what it will be at each depth, by the rules; null where it cannot go. */
  there?: ({ power: number; left: number; loaded: boolean; seen: boolean } | null)[];
  // in the water
  depth?: number;
  seen?: boolean;
  known?: boolean;
  contact?: number;
  damage?: number;
  loaded?: boolean;
  paid?: [number, number];
  look?: number;
  flagship?: boolean;
  left?: number;
  fresh?: boolean;
  /** Launched this turn: its torpedo lies ready, and may not be fired before its side's next turn. Of a card: so it would be. Of a standing
   * order: it counts from its side's next turn on. */
  waits?: boolean;
  moved?: boolean;
  aims?: Record<string, Aim>;
  /** One of mine that can guard on their turn as it lies now: it is loaded, and no aircraft. */
  steps_in?: boolean;
  /** What diving costs one of my boats. */
  dive?: number;
  /** One of mine that the other side has seen before, or that has done what only it does. */
  they_know_it?: boolean;
  /** A boat of the other side that comes to its depth is found. */
  finds_visitors?: boolean;
  /** Of an order that lies at a depth. */
  at?: Depth;
  /** What it will do by itself when its side's turn begins or ends next, if nothing changes until then. */
  next?: Next;
  [key: string]: unknown;
}

export interface Side {
  flagship: string;
  hull: number;
  hull_max: number;
  torpedoes: number;
  sonar: number;
  torpedoes_a_turn: number;
  sonar_a_turn: number;
  hand: string[];
  hand_size: number;
  library: number;
  boats: string[];
  standing: string[];
  wreck: string[];
  shots: number;
  unguarded: boolean;
  [key: string]: unknown;
}

export interface Water {
  name: string;
  lit: boolean;
  look: number;
  cold: Who[];
  flare: boolean;
}

export interface Shot {
  from: string;
  to: string;
  power: number;
  damage: number;
  /** If nobody steps in. */
  hull_left: HullLeft;
  seen: boolean;
  look: number;
  guards: Record<string, Answer>;
}

export interface DepthsBoard extends Board {
  round: number;
  active: Who;
  depths: Water[];
  light: number;
  light_sinks_in: number | null;
  /** So many depths deeper than the rounds alone would have it, or higher: what cards have done to it. */
  light_by_cards?: number;
  room: number;
  cap: number;
  you: Side;
  foe: Side;
  shot: Shot | null;
  cards: Record<string, Card>;
}

export const SIDES = ['you', 'foe'] as const;

/** Which side a boat in the water is on. */
export const sideOf = (board: DepthsBoard, id: string): Who | null =>
  (board.you.boats.includes(id) ? 'you' : board.foe.boats.includes(id) ? 'foe' : null);

/** How a boat stands before the eye: its painting, its own shadow (it is known, and dark), or a shape nobody can read. */
export type Seen = 'hull' | 'shade' | 'dark';
export const howSeen = (card: Card, mine: boolean): Seen => (mine || card.seen ? 'hull' : card.known ? 'shade' : 'dark');

/** One of my boats that can fire now, at something it reaches. */
export const canFire = (card: Card): boolean => Object.keys(card.aims ?? {}).length > 0;

/** It is in the water, and not in a hand. */
export const isBoat = (card: Card): boolean => typeof card.depth === 'number';

/** Where it can lie, in words. */
export const reaches = (c: Card) => (c.top === undefined || c.floor === undefined ? '' : c.top === c.floor ? `${DEPTH_NAMES[c.top]} only` : `${DEPTH_NAMES[c.top]} to ${DEPTH_NAMES[c.floor]}`);
