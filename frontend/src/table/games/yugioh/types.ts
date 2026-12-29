/** The duel as `board()` in `src/table/games/yugioh.py` serves it. */
import type { Board } from '../../types';

export type Side = 'you' | 'foe';
export type Kind = 'monster' | 'spell' | 'trap';

export interface Card {
  name: string;
  /** Nobody at this seat may know what it is; `kind` is then "monster" or "back". */
  hidden?: true;
  kind: Kind | 'back';
  sub: string;
  text: string;
  /** The same as you read it, of a card that speaks to the other side: its "you" is not you. */
  told?: string;
  /** What it says instead of its printed words, on the field and with a monster that hangs on it. */
  says?: string;
  art: string;
  /** The moments it answers. */
  answers: string[];
  yours: boolean;
  /** It comes to stand on the other side. */
  given?: boolean;
  /** No tribute brings it: it comes as its own words say. */
  own_way?: boolean;
  used_up?: boolean;

  level?: number;
  attribute?: string;
  race?: string;
  atk?: number;
  def?: number;
  tributes?: number;
  flips?: boolean;

  /** A monster on the field. */
  stands?: 'atk' | 'def' | 'set';
  since?: number;
  down?: boolean;
  printed?: [number, number];
  /** Yours, face-down: the attack it has once it is turned up. */
  turned_up?: number;
  held_by?: string[];
  /** The cards on the field that change its attack for as long as they lie there. */
  raised_by?: string[];
  frozen?: boolean;
  charge?: number;
  used?: boolean;
  home?: Side | null;
  ready?: boolean;
  why_not?: string | null;
  /** Yours, and it can do nothing now: its refused move says why, and the frame tells that. */
  idle?: boolean;

  /** A spell or trap on the field. */
  up?: boolean;
  holds?: string | null;
  count?: number;
  live?: boolean;
  let_pass?: [string, number][];
  ruled_out?: string[];
}

/** The places the next card from the hand comes to: face-up, and face-down. The same twice when one is left, -1 when none is. */
export type Next = [up: number, down: number];

export interface Half {
  life: number;
  /** The most the other side's monsters can take from it in battle, as the table stands: this turn if it is theirs, else in their next. */
  can_lose: number;
  next: { monsters: Next; backs: Next };
  hand: string[];
  hand_size: number;
  deck: number;
  grave: string[];
  banished: string[];
  extra: string[] | number;
  monsters: (string | null)[];
  backs: (string | null)[];
  field: string | null;
  summoned: boolean;
  guessed: boolean;
  safe: boolean;
  unhurt: boolean;
}

export interface Clash {
  attack: number;
  /** Null: the target lies face-down. */
  against: number | null;
  attacker_falls?: boolean;
  target_falls?: boolean;
  to_attacker?: number;
  to_target?: number;
}

export interface Moment {
  asked: Side | null;
  kind: string;
  by: Side;
  cards?: string[];
  target?: string | null;
  clash?: Clash;
  played?: string;
  hits?: string[];
}

export interface Unseen {
  name: string;
  kind: Kind;
  sub: string;
  art: string;
  text: string;
  answers: string[];
  left: number;
  of: number;
}

export interface DuelBoard extends Board {
  own_turn: number;
  active: Side;
  phase: 'main' | 'battle' | 'after';
  you: Half & Record<string, unknown>;
  foe: Half & Record<string, unknown>;
  moment: Moment | null;
  chain: { card: string; by: Side; targets: string[]; undone: boolean }[];
  guess: { at: string[]; cost: number; done: boolean };
  /** `chosen`: what has been picked already for the same thing, as the first of the two that Mobius takes. */
  asks: { asked: Side; card: string | null; what: string; may?: boolean; chosen?: string[]; /** Of one that asks for several, how many are still wanted. */ left?: number } | null;
  clashes: Record<string, Record<string, Clash>>;
  /** The moves, by id, that close the battle while another monster could still attack. */
  ends_battle?: string[];
  /** The monsters of your hand that would not attack this turn, came they now, each with the reason. */
  no_attack?: Record<string, string>;
  unseen: Unseen[];
  cards: Record<string, Card & Record<string, unknown>>;
}

export const SIDES = ['foe', 'you'] as const;
export const other = (side: Side): Side => (side === 'you' ? 'foe' : 'you');
