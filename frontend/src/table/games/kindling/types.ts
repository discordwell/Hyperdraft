/** The board of `src/table/games/kindling.py`. A creature in play keeps the id of the card it was laid as; `form` says what it is now. */
import { isUnsure, type Board, type Move, type Who } from '../../types';

export type Light = 'ember' | 'rain' | 'leaf' | 'sun' | 'moon';
export type Need = Light | 'any';
export type Size = 'small' | 'grown' | 'vast';

/** The round marks at a creature, in the order they are drawn. */
export const MARKS = ['asleep', 'held', 'burns', 'guard', 'damage_up'] as const;
export type Mark = (typeof MARKS)[number];

export interface Attack {
  name: string;
  /** Lights it asks for; it does not use them up. */
  cost: number;
  /** Of a creature in play: what it takes now, all blows together. As printed: null when it is counted. */
  damage: number | null;
  times: number;
  text: string;
  lights_short?: number;
  /** Of one in front: whom on the other bench it strikes as well, without being asked. */
  also?: string[];
  fells?: boolean;
  /** Of a creature in play, or of a form it may become: its number in words, and what it is made of. */
  says?: string;
}

export interface Become {
  form: string;
  name: string;
  short_of: Need[];
  ready: boolean;
  /** What it would have left, and how its best attack would strike, had it just become this. */
  health?: number;
  attack?: Attack;
  /** Which card tells of it, where that is not `form`: one of theirs is read from the other side. */
  look?: string;
}

export interface Haunt {
  name: string;
  text: string;
}

export interface Card {
  name: string;
  form: string;
  kind: 'creature' | 'charm' | 'place' | 'ghost';
  art: string;
  text: string;
  /** Its words for who reads them across the table (`kit/sides.ts`): on one of theirs, where they differ. */
  across?: string;
  /** What it leaves with whoever is fed it. */
  gives?: Light[];
  size?: Size;
  family?: string;
  health?: number;
  attacks?: Attack[];
  powers?: string[];
  haunt?: Haunt;
  grows_into?: string[];
  needs?: Need[];
  /** Of a charm in the hand that aims at nobody: which of your creatures it does something to now. */
  acts_on?: string[];
  /** Of a creature in the hand: the lights it gives, as it is laid, to another that one picks. */
  /** So many of the newest lights of the first one it is let go on go to the second. */
  hands_over?: number;
  hands_on?: Light[];
  /** Played on one of your own, that one falls. */
  fells_own?: boolean;
  /** A power of its swallows one of your own. */
  swallows?: boolean;
  /** In play only, from here on. */
  full_health?: number;
  lights?: Light[];
  haunts?: Haunt[];
  can_become?: Become[];
  candles_if_it_falls?: number;
  ghost?: { gives: Light[]; haunt: string };
  /** Powers that can be used now. */
  powers_left?: number;
  asleep?: boolean;
  held?: boolean;
  /** Told by a beat and never by the server: somebody has it in his jaws, and its stand is empty until the next thing is told. */
  swallowed?: boolean;
  burns?: number;
  guard?: number;
  damage_up?: number;
  /** What each round mark at it means now, and what it may still use. */
  marks?: Partial<Record<Mark | 'power', string>>;
  came_this_turn?: boolean;
  grew_this_turn?: boolean;
  [key: string]: unknown;
}

export interface Side {
  candles: number;
  front: string | null;
  bench: string[];
  ghosts: string[];
  hand_size: number;
  deck: number;
  used: string[];
  hand?: string[];
  cards_to_feed?: number;
  can_step_back?: boolean;
  /** Of your own, in your turn: a creature of the hand has room on the table. The lesson asks. */
  can_lay?: boolean;
  lights_to_step_back?: number;
  lights_waiting?: Light[];
  [key: string]: unknown;
}

export interface KinBoard extends Board {
  whose: Who | 'over';
  deciding: 'open' | 'promote' | 'take' | 'main' | null;
  no_attack_yet: boolean;
  /** Whose turn it is. Who decides now is `whose`, and that may be the other side. */
  turn_of?: Who;
  /** Whether the side whose turn it is may still attack in it. */
  attack_may_come?: boolean;
  you: Side;
  foe: Side;
  place?: string;
  place_laid_by?: Who;
  /** The cards of your deck you may take one of. */
  looking?: string[];
  cards: Record<string, Card>;
}

/** What the server tells of a move, in order (`Kindling.beats`). */
export interface Told {
  kind: string;
  who?: Who;
  id?: string;
  on?: string | null;
  to?: string;
  by?: string;
  n?: number;
  left?: number;
  form?: string;
  light?: Light;
  lights?: Light[];
  /** A card drawn: by whose power, or for whose fall. */
  gave?: string;
  lost?: string;
}

/** What a creature still in the hand may become: its forms as they are printed. */
export const foretold = (card: Card | undefined, cards: Record<string, Card>): Become[] => (card?.grows_into ?? []).flatMap((f) => (cards[f]?.needs
  ? [{ form: f, name: cards[f].name, short_of: cards[f].needs!, ready: false, health: cards[f].health, attack: cards[f].attacks?.slice(-1)[0] }] : []));

/** Whom a move is done to. What a card or a jaw does to one of your own is found at the seal over its head, a place by itself (`moves` in index.tsx). */
export const whom = ({ placement, targets }: Pick<Move, 'placement' | 'targets'>): string | undefined => (/^(on|mouth)_/.test(placement ?? '') ? placement!.replace(/^(on|mouth)_/, '') : targets[0]);

/** A value of a previewed board, or undefined where something hidden decides it. */
export const known = <T,>(v: T | undefined | null): T | undefined => (v === null || v === undefined || isUnsure(v) ? undefined : v);
/** A list of a previewed board, without what cannot be known. */
export const list = <T,>(v: T[] | undefined | null): T[] | undefined => {
  const all = known(v);
  return Array.isArray(all) ? all.filter((x) => !isUnsure(x)) : undefined;
};

export const SIDES: readonly Who[] = ['you', 'foe'];
export const MOST_CANDLES = 6;
export const BENCH = 4;
