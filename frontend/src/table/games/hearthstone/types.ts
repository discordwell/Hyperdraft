/** Hearthstone's board as `src/table/games/hearthstone.py` sends it. */
import type { Board } from '../../types';

export interface Card {
  name: string;
  kind: 'minion' | 'spell' | 'weapon' | 'power' | 'hero';
  class: string;
  tribe: string;
  text: string;
  /** Of a card of theirs whose words name a side: the same as you read them (kit/sides.ts), whole and what it does when burned. */
  across?: string;
  ember_across?: string | null;
  /** The text taken apart, as it is printed (its signs are read from these): in play, when burned, as a stone, as a trap. */
  in_play: string;
  ember: string | null;
  glow: string | null;
  trap: string | null;
  cost: number;
  printed_cost?: number;
  power_cost?: number;
  attack?: number;
  health?: number;
  max_health?: number;
  /** A hero's. */
  armor?: number;
  printed_attack?: number;
  printed_health?: number;
  keywords?: string[];
  can_attack?: boolean;
  /** It came since its side's turn began. */
  new?: boolean;
  /** What a card that counts something, or asks whether something is so, comes to if it is played now. */
  now?: number | string;
  /** Why its cost, Attack or Health is not what is printed on it. */
  why?: string;
  frozen?: boolean;
  hurt?: boolean;
  art: string;
  /** What stands there, or what it does, once it is played or used in each of its ways, in the order of `Move.modes`. */
  ways?: Way[];
  [key: string]: unknown;
}

/** One of the two of "Choose one": a minion as it will stand, or a spell that does this. */
export type Way = Pick<Card, 'name' | 'kind' | 'art' | 'text' | 'attack' | 'health' | 'printed_attack' | 'printed_health' | 'keywords'>;

export interface Side {
  class: string;
  hero: string;
  power: string;
  power_used: boolean;
  life: number;
  armor: number;
  /** The most that what stands on the other side and its hero power can deal to this hero in that side's turn, now or next. */
  threat: number;
  /** So much of it the other side's hero power brings. */
  threat_by_power?: number;
  /** Yours only: how much more they can deal in that turn with one card that lies face up in their hearth, and which. */
  threat_from_their_hearth?: number;
  threat_from_their_hearth_by?: string | null;
  /** What blows have dealt to the hero in this turn, also what was more than he had left. */
  damage_this_turn?: number;
  mana: number;
  mana_next_turn: number;
  stones: number;
  stones_max: number;
  hearth: string[];
  face_down: string[];
  tended: boolean;
  burns_left: number;
  dim_now: number;
  dim_next: number;
  weapon: string | null;
  hand: string[];
  hand_size: number;
  deck: number;
  next_empty_draw: number;
  /** How many of its oldest stones the draw as its next turn begins will take, the deck being empty; and what it costs its hero. */
  next_turn_draw_takes: number;
  next_turn_draw_hurts: number;
  /** What a stone of theirs that lies face down may be. */
  traps_unseen: { name: string; text: string; across?: string; left: number; /** The stones that may be this one: it would not have sprung yet. */ may: string[] }[];
  minions: string[];
  minions_max: number;
  graveyard: string[];
  [key: string]: unknown;
}

/** A trap that may lie face down over there and would spring at the move being weighed. */
export interface Answer {
  name: string;
  art: string;
  text: string;
  /** How many of it are unseen. */
  left: number;
  /** What becomes of the card that moves: it dies, goes back to the hand, or loses so much Health. */
  does: 'dies' | 'back' | number | null;
  /** What your hero loses. */
  hero: number;
}

export interface Hearthstone extends Board {
  active: 'you' | 'foe';
  phase: 'mulligan' | 'main' | 'over';
  ask: { by: 'you' | 'foe'; from: string; what?: string; into?: 'hearth' | 'hand' | 'table' | null; at?: string[]; cards?: string[] } | null;
  /** In a preview, which shows the move as it goes if none of these springs. */
  answers?: Answer[];
  put_back: string[];
  you: Side;
  foe: Side;
  cards: Record<string, Card>;
}

/** Whether this card can be known: a preview that turns something up may only say that it is there. */
export const known = (card: Card | undefined): card is Card => typeof card?.name === 'string';

/** One of yours that came this turn and can do nothing yet: it keeps most of its light until you end the turn, for it is what you have
 * just done and not one that is spent. Those that can attack have all of it. */
export const arrived = (board: Hearthstone, who: 'you' | 'foe', card: Card): boolean => who === 'you' && board.active === 'you' && !!card.new && !card.can_attack;

/** What a side's hero loses in blows between two boards, also what is more than he has left. In a preview any number may be open. */
export function dealt(was: Hearthstone, now: Hearthstone, who: 'you' | 'foe'): number {
  const sum = (n: unknown) => (typeof n === 'number' ? n : 0), a = was[who], b = now[who];
  if (typeof b.life !== 'number' || typeof b.armor !== 'number') return 0;
  const before = was.turn === now.turn && was.active === now.active ? sum(a.damage_this_turn) : 0; // it counts anew each turn
  return Math.max(a.life + a.armor - b.life - b.armor, sum(b.damage_this_turn) - before, 0);
}
