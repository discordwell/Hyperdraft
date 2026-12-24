/** Who is on the door just now, for what moves them: `life.ts` when nobody asks for it, and the pointer. */
import type { PoseName } from '../paint/poses';
import type { Face } from '../paint/cat';
import type { Who } from '../types';
import type { Lies } from './places';

/** What one does for a while instead of lying there. */
export interface Act { pose?: PoseName; flip?: boolean; face?: Face; does?: 'yawns' | 'washes'; walks?: boolean }
export interface Actor {
  k: string;
  who: Who;
  /** How it lies at home; of one that only looks out of a basket or in at the window there is none. */
  lies: Lies | null;
  /** The middle of its head, px. */
  x: number;
  y: number;
  /** It is turned over, so left is right. */
  flip: boolean;
  /** Its eyes are open, and may follow something. */
  awake: boolean;
  el: HTMLElement;
  /** Whoever begins something with it counts on, and what was begun before ends there. */
  turn: number;
  shows: (act: Act | null) => void;
  looks: (face: Face | null) => void;
}
export type Cast = Set<Actor>;
