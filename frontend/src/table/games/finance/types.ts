/** The board as `src/table/games/finance.py` sends it. A previewed one has `Unsure` where something hidden decides: read numbers with `num`. */
import { isUnsure, type Board, type Move, type Who } from '../../types';

export type Kind = 'trader' | 'gear' | 'order' | 'hidden' | 'fixture';

export interface Card {
  name: string;
  kind: Kind;
  house: string | null;
  cost?: number;
  text?: string;
  /** On a card of theirs: its words turned to you, where they name a side (`kit/sides.ts`). */
  across?: string;
  keywords?: string[];
  /** The name of its drawing in `art/`. */
  draw: string;
  attack?: number;
  health?: number;
  credit?: number;
  called?: string;
  side?: Who;
  face_down?: boolean;
  /** Of a Trader on the floor. */
  debt?: number;
  can_borrow?: number;
  can_repay?: number;
  /** The part of its Debt that cannot be paid back yet. */
  debt_taken_this_turn?: number;
  /** Made by a card, and nowhere once it leaves the floor. */
  token?: boolean;
  due_if_it_dies?: number;
  printed_attack?: number;
  printed_health?: number;
  spent?: boolean;
  just_came?: boolean;
  can_attack?: boolean;
  cannot_block_this_turn?: boolean;
  dies_at_end_of_turn?: boolean;
  gear?: Card[];
  bet_against?: string | null;
  /** Of a piece with something to use. */
  used_this_turn?: boolean;
  holds_cash?: number | null;
  [key: string]: unknown;
}

/** A part of what a side loses, by what takes it; less than 0: it gains that. */
export interface Took {
  why: 'attack' | 'rate' | 'due' | 'dry' | 'cards';
  n: number;
  /** Which of them, and how much each: all of these take, or all of them give. */
  cards?: { name: string; n: number }[];
}

/** A side's Capital and what its next bill does to it: the rules play that on, with everything that happens until then. */
export interface Purse {
  capital: number;
  debt: number;
  rate: number;
  bill: number;
  capital_after_bill: number;
  /** What it loses until its bill is paid, and in the attack that is lined up or being blocked. */
  bill_takes: Took[];
  fight_takes: Took[];
}

export interface Side extends Purse {
  cash: number;
  cash_next_turn: number;
  empty_draw_costs: number;
  hand: string[];
  hand_size: number;
  library: number;
  floor: string[];
  fixtures: string[];
  face_down: string[];
  discard: string[];
  [key: string]: unknown;
}

export interface Day {
  day: number;
  rate: number;
  /** What each side pays for a Debt that day; null: it has paid already. */
  your_rate: number | null;
  their_rate: number | null;
  /** What each side pays that day for all its Debt. */
  your_bill: number | null;
  their_bill: number | null;
  /** By then its bills have taken all it has. */
  you_out?: boolean;
  they_out?: boolean;
  /** The Debt that cards put on it until then. */
  your_debt_from?: { name: string; n: number }[];
  their_debt_from?: { name: string; n: number }[];
}

/** The board that a preview lets the street show already. Not at the end of the turn: what is asked there is today's bill,
 *  and the board after it has turned to the next day and the next bill. */
export const ahead = (preview: { move: Move; board?: unknown } | null | undefined): FinanceBoard | undefined =>
  preview && preview.move.kind !== 'end' ? preview.board as FinanceBoard | undefined : undefined;

/** What the banners, the flags and the bell tell: both sides as the board (or the preview) has them, and as the attack that
 *  is lined up or being blocked leaves them, when there is one. */
export function telling(board: FinanceBoard, preview: { move: Move; board?: unknown } | null | undefined) {
  const then = ahead(preview);
  const attack = !then || !('attack' in then) || isUnsure(then.attack) ? board.attack : then.attack;
  const end = attack?.as_it_stands && !isUnsure(attack.as_it_stands) ? attack.as_it_stands : null;
  const purse = (of: 'now' | 'after', who: Who): Purse => {
    const seen = [of === 'after' ? end?.[who] : undefined, then?.[who], board[who]];
    const read = (key: keyof Purse) => seen.map((side) => num(side?.[key])).find((n) => n !== null) ?? 0;
    const parts = (key: 'bill_takes' | 'fight_takes') => seen.map((side) => side?.[key]).find((p): p is Took[] => Array.isArray(p)) ?? [];
    return { capital: read('capital'), debt: read('debt'), rate: read('rate'), bill: read('bill'), capital_after_bill: read('capital_after_bill'), bill_takes: parts('bill_takes'), fight_takes: parts('fight_takes') };
  };
  const tape = [end?.tape, then?.tape, board.tape].find((t): t is Day[] => Array.isArray(t)) ?? [];
  return { now: { you: purse('now', 'you'), foe: purse('now', 'foe') }, after: { you: purse('after', 'you'), foe: purse('after', 'foe') }, tape };
}

/** The Rate that a day's flag shows. Today: what whoever's turn it is (`by`) pays, for that is the bill that comes next (a flag said 0 under their Rate Hike,
 *  and 1 was paid, 2026-12-24). On the days after: what is paid by everybody, when a card has moved it for both; where the two differ it is the day's own, and
 *  each has theirs beside it. */
export function rateOn(day: Omit<Day, 'your_bill' | 'their_bill'> | undefined, by?: Who): number | null {
  const you = num(day?.your_rate), foe = num(day?.their_rate), own = by === 'you' ? you : by === 'foe' ? foe : null;
  if (own !== null) return own;
  return (you === null || foe === null || you === foe ? you ?? foe : null) ?? num(day?.rate);
}

export interface Attack {
  done: boolean;
  line: string[];
  blocks: Record<string, string>;
  may_block: Record<string, string[]>;
  as_it_stands: { you: Purse; foe: Purse; tape: Day[]; die: string[] } | null;
}

export interface FinanceBoard extends Board {
  active: Who;
  phase: 'deal' | 'main' | 'block' | 'choice' | 'over';
  tape: Day[];
  you: Side;
  foe: Side;
  attack: Attack | null;
  swapping: string[];
  ask: { words: string; options: string[] } | null;
  cards: Record<string, Card>;
}

/** A number of a board that may be a previewed one, or null where it cannot be known. */
export const num = (v: unknown): number | null => (typeof v === 'number' ? v : null);
export const list = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);

/** A card as it can be drawn. In a preview one may come that nobody knows yet: it is a balloon without a face. */
export function drawn(card: Card | undefined): Card | undefined {
  if (!card) return undefined;
  if (isUnsure(card) || isUnsure(card.draw) || isUnsure(card.name) || isUnsure(card.kind)) return { name: '', kind: 'order', house: null, draw: 'balloon' };
  return Object.fromEntries(Object.entries(card).filter(([, v]) => !isUnsure(v))) as Card;
}
