/** A Magic board as the server gives it: the shape is written down at the top of `src/table/games/mtg.py`. */
import type { Board, Who } from '../types';

export type Colour = 'W' | 'U' | 'B' | 'R' | 'G';
export const COLOURS: readonly Colour[] = ['W', 'U', 'B', 'R', 'G'];

export interface Card {
  name: string;
  line: string;
  text: string;
  types: string[];
  /** To cast it now; `printed` when that differs. */
  cost?: string;
  printed?: string;
  value?: number;
  colors?: Colour[];
  rarity?: string;
  art: string;
  face: string;
  artist?: string;
  token?: boolean;
  /** Lay in the first hand from outside the deck: taken from somebody who was beaten. */
  prize?: boolean;
  power?: number;
  toughness?: number;
  base?: [number, number];
  damage?: number;
  counters?: Record<string, number>;
  keywords?: string[];
  tapped?: boolean;
  sick?: boolean;
  /** Of a Class, or how many doors of a room are open: 2 or more. */
  level?: number;
  /** What it is attached to. */
  on?: string;
  /** Cards it keeps in exile. */
  held?: string[];
  modes?: string[];
  uses?: { label: string; cost: string; tap: boolean }[];
  [key: string]: unknown;
}

export interface Side {
  id: string;
  life: number;
  hand: string[];
  hand_size: number;
  library: number;
  top: string[];
  creatures: string[];
  lands: string[];
  others: string[];
  graveyard: string[];
  exile: string[];
  mana: { total: number } & Partial<Record<Colour, number>>;
  land_drop: boolean;
  /** 0 for none, 4 at most. */
  speed?: number;
  [key: string]: unknown;
}

export interface Lane {
  attacker: string;
  at: string;
  blockers: string[];
  dies: boolean;
  kills: string[];
  through: number;
}

export interface Combat {
  by: Who;
  stage: 'placing' | 'attacked' | 'blocked' | 'done';
  lanes: Lane[];
  result: { you: number; foe: number; dies: string[] } | null;
  could: { blocker: string; attacker: string; blocker_dies: boolean; attacker_dies: boolean }[];
}

export interface Item {
  id: string;
  card: string | null;
  name: string;
  by: Who;
  kind: 'spell' | 'ability' | 'trigger';
  text: string;
  targets: string[];
  x: number | null;
}

export interface MagicBoard extends Board {
  active: Who;
  step: string;
  you: Side;
  foe: Side;
  stack: Item[];
  combat: Combat | null;
  ask: { kind: string; prompt: string; source: string | null } | null;
  stops: { hold: boolean } | null;
  cards: Record<string, Card>;
}

export const has = (card: Card | undefined, type: string): boolean => !!card?.types?.includes(type);
/** The picture's address under `/api/pic/`, which can be had at a width. */
export const drawn = (address: string): string => decodeURIComponent(address.replace(/^\/api\/pic\//, ''));
