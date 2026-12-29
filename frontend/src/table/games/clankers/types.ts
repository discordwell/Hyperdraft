/** The board as `src/table/games/clankers.py` sends it. */
import type { Board, Who } from '../../types';

export type Kind = 'core' | 'chassis' | 'weapon' | 'armour' | 'gadget' | 'program' | 'machine';

export interface Act {
  words: string;
  cost: number;
  exhausts: boolean;
  done_this_turn: boolean;
}

/** Any card, printed. What a card in play or in a hand has beside it depends on where it is. */
export interface Card {
  name: string;
  kind: Kind;
  text: string;
  /** With a card of theirs: its words turned to who reads them (`kit/sides.ts`). */
  across?: string;
  art: string;
  printed_cost: number;
  mounts?: number;
  takes_mounts?: number;
  drone?: boolean;
  /** In a hand. */
  cost?: number;
  cost_alone?: number;
  cost_on?: Record<string, number>;
  /** What makes it cost more or less than is printed on it: the card, whose it is and by how much. */
  cost_by?: [name: string, whose: Who, n: number][];
  /** The card the last move played: what it cost then. */
  paid?: number;
  power?: number;
  body?: number;
  can_do?: Act[];
  /** A part, where it is welded. */
  on?: string;
  layer?: number;
  outermost?: boolean;
  full_body?: number;
  /** A robot. */
  called?: string;
  side?: Who;
  chassis_power?: number;
  chassis_body?: number;
  chassis_full_body?: number;
  power_from_others?: number;
  power_this_turn_only?: number;
  parts?: string[];
  free_mounts?: number;
  ready?: boolean;
  built_this_turn?: boolean;
  stays_exhausted_next_turn?: boolean;
  /** Its turn has begun and it was not readied; a match on an older server does not say it. */
  stays_exhausted_this_turn?: boolean;
  may_attack?: boolean;
  why_it_may_not_attack?: string | null;
  may_attack_next_turn?: boolean;
  may_block?: boolean;
  /** The part welded on it that keeps it from attacking and blocking. */
  held_by?: string | null;
  /** It came this turn: what programs do for it begins with its owner's next. */
  not_yet_this_turn?: boolean;
  sent?: boolean;
  hits_smaller_by?: number;
  hits_the_chassis_first?: boolean;
  /** Of a program that has been run, while somebody can run it once more: what that costs. */
  cost_again?: number;
  /** And whether it asks then what it is to run on. */
  asks_next?: boolean;
  /** Of a program: how large what it does is by now, where that grows with those run before it. */
  number_now?: number;
  /** Of a program that changes a whole side, and is no trifle: the whole hall stirs (`whole.ts`). */
  for_all?: boolean;
  /** Of a machine that runs dry: how many attacks it still lasts. */
  water?: number;
  [key: string]: unknown;
}

export interface Robot extends Card {
  /** Programs of the other side do nothing to it. */
  out_of_reach?: boolean;
  called: string;
  /** While the move is still told in which it climbed out of that wreck: it stands where that one stood. */
  out_of?: string;
  side: Who;
  power: number;
  body: number;
  parts: string[];
  mounts: number;
  free_mounts: number;
  ready: boolean;
  sent: boolean;
}

export interface Side {
  id: string;
  core: string;
  workshop: number;
  /** So far below nothing it went (a move that ends the match, foreseen); 0 for one that stands. */
  workshop_below?: number;
  workshop_when_whole: number;
  turns_begun: number;
  compute: number;
  compute_next_turn: number;
  hand: string[];
  hand_size: number;
  library: number;
  robots: string[];
  machines: string[];
  programs_run: string[];
  this_turn: { built: number; welded: number; programs: number } | null;
  /** On its own turn: what is left of its workshop if everybody who stands on the other side now attacks next turn; below 0 by how much it is lost. */
  workshop_if_they_all_strike_back: number | null;
  /** The card there beside which a robot attacks the turn it is built; told of the side that waits. */
  new_robots_attack_at_once_by?: string | null;
  [key: string]: unknown;
}

export interface Lane {
  attacker: string;
  blocker: string | null;
  /** The card of the attacker because of which what gets through counts double; `through` has it already. */
  doubled_by?: string | null;
  through: number;
  /** With what each of the two hits when they meet; null for one that breaks on the way, or is not there. */
  attacker_hits_for: number | null;
  blocker_hits_for: number | null;
  attacker_breaks: boolean;
  attacker_loses: string[];
  attacker_body_after: number;
  blocker_breaks: boolean;
  blocker_loses: string[];
  blocker_body_after: number | null;
  /** What is left of each part that is hit and stays on, by its id. */
  parts_after?: Record<string, number>;
}

export interface Attack {
  by: Who;
  lanes: Lane[];
  /** What the fight leaves of the workshop; below 0 by how much it is lost. */
  workshop_after: number;
  /** The most that can be left, if they stand in the way as well as they can: before they have been asked. */
  workshop_if_they_block?: number | null;
  /** And who of them stands in the way then. */
  who_would_block?: string[];
  /** And of the workshop of whoever attacks: a Containment Sergeant that stands in the way answers each part that comes off. A match on an older server does not say it. */
  own_workshop_after?: number;
  /** How many attacks more the machines last that hit those on their way, by their ids; at 0 one is empty, and goes. */
  water_after?: Record<string, number>;
  /** And once what stands ready on the attacking side has fired at the end of the turn. */
  workshop_at_the_end_of_the_turn: number;
  ends_the_match: boolean;
}

export interface Clankers extends Board {
  active: Who;
  to_move: Who | null;
  phase: 'mulligan' | 'building' | 'attacking' | 'attacked' | 'blocks' | 'question' | 'over';
  overtime: { from_turn: number; turns_until: number; next_loss: number };
  you: Side;
  foe: Side;
  yard: string[];
  yard_price: number;
  attack: Attack | null;
  question: { side: Who; by: string; words: string } | null;
  /** Who took most off the workshop that came down; `shown`: the card that stands for it, a robot or none. Null until then, and where somebody gave up. */
  did_most: { name: string; /** How many of that name did it together. */ of?: number; shown: string | null; amount: number } | null;
  cards: Record<string, Card>;
}

export const other = (who: Who): Who => (who === 'you' ? 'foe' : 'you');
/** Whose robots stand without current once it is over: those of the workshop that came down. */
export const isDead = (over: { won: boolean | null } | null, who: Who): boolean => over?.won === (who === 'foe');
export const isPart = (card: Card | undefined): boolean => card !== undefined && /^(weapon|armour|gadget)$/.test(card.kind);
/** Which of the four workshops a core stands for. */
export const SHOPS = ['forge', 'ethos', 'mirth', 'bulwark'] as const;
export type Shop = typeof SHOPS[number];
export const shopOf = (core: string | undefined): Shop =>
  (core?.startsWith('MIRTH') ? 'mirth' : core?.startsWith('ETHOS') ? 'ethos' : core?.startsWith('BULWARK') ? 'bulwark' : 'forge');
/** The name of the files of a card: its painting's. */
export const fileOf = (card: Pick<Card, 'art'>): string => decodeURIComponent(card.art.split('/').pop() ?? '').replace(/\.png$/, '');
/** How heavy it is, 0 to 1, by the body it was made with. */
export const bulkOf = (card: Card): number => Math.min(1, ((card.chassis_full_body ?? card.full_body ?? card.body ?? 2) + (card.parts?.length ?? 0) * 1.5) / 12);
