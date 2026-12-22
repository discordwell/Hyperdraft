/** Hearthstone's board as `src/table/games/hearthstone.py` sends it. */
import type { Board } from '../../types';

export interface Card {
  name: string;
  kind: 'minion' | 'spell' | 'weapon' | 'power' | 'hero';
  class: string;
  tribe: string;
  text: string;
  /** The text taken apart: in play, when burned, as a stone, as a trap. */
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
  printed_attack?: number;
  printed_health?: number;
  keywords?: string[];
  can_attack?: boolean;
  frozen?: boolean;
  hurt?: boolean;
  art: string;
  [key: string]: unknown;
}

export interface Side {
  class: string;
  hero: string;
  power: string;
  power_used: boolean;
  life: number;
  armor: number;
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
  /** What the draw as its next turn begins will cost its hero. */
  next_turn_draw_hurts: number;
  minions: string[];
  graveyard: string[];
  [key: string]: unknown;
}

export interface Hearthstone extends Board {
  active: 'you' | 'foe';
  phase: 'mulligan' | 'main' | 'over';
  ask: { by: 'you' | 'foe'; from: string; what?: string; at?: string[]; cards?: string[] } | null;
  put_back: string[];
  you: Side;
  foe: Side;
  cards: Record<string, Card>;
}

/** Whether this card can be known: a preview that turns something up may only say that it is there. */
export const known = (card: Card | undefined): card is Card => typeof card?.name === 'string';
