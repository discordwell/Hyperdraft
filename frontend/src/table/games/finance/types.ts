/** The board as `src/table/games/finance.py` sends it. A previewed one has `Unsure` where something hidden decides: read numbers with `num`. */
import { isUnsure, type Board, type Move, type Who } from '../../types';

export type Kind = 'trader' | 'gear' | 'order' | 'hidden' | 'fixture';

export interface Card {
  name: string;
  kind: Kind;
  house: string | null;
  cost?: number;
  text?: string;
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

export interface Side {
  capital: number;
  cash: number;
  cash_next_turn: number;
  debt: number;
  rate: number;
  bill: number;
  capital_after_bill: number;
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
}

/** The board that a preview lets the street show already. Not at the end of the turn: what is asked there is today's bill,
 *  and the board after it has turned to the next day and the next bill. */
export const ahead = (preview: { move: Move; board?: unknown } | null | undefined): FinanceBoard | undefined =>
  preview && preview.move.kind !== 'end' ? preview.board as FinanceBoard | undefined : undefined;

/** The Rate that a day's flag shows: what is paid on it, when a card has moved it for everybody who has yet to pay. */
export function rateOn(day: Day | undefined): number | null {
  const paid = [num(day?.your_rate), num(day?.their_rate)].filter((r): r is number => r !== null);
  return paid.length && paid.every((r) => r === paid[0]) ? paid[0] : num(day?.rate);
}

export interface Attack {
  done: boolean;
  line: string[];
  blocks: Record<string, string>;
  may_block: Record<string, string[]>;
  as_it_stands: { your_capital: number; their_capital: number; die: string[] } | null;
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
