import type { Page } from './units.js';
export type Hand = 'hand-open' | 'hand-claw' | 'hand-flat' | 'hand-hang';
export type Limb = {
  readonly root: readonly [number, number]; readonly wrist: readonly [number, number]; readonly k: number; readonly bend: 1 | -1; readonly hand: Hand;
  /** The colour of her skin where it comes out of her: there it spreads, takes that colour and throws a shadow. */ readonly foot?: readonly [number, number, number]; /** How much larger the hand is than the arm, and how much longer its fingers. */ readonly big?: number; readonly reach?: number;
  /** The far edge of what it holds: x, y, the way along it, and how far beyond it the finger tips are still seen. */ readonly under?: readonly [number, number, number, number]; readonly aim?: number; readonly grip?: number; readonly over?: boolean; readonly part?: 'behind' | 'front'; readonly light?: number; readonly tint?: readonly [number, number, number]; readonly haze?: readonly [number, number, number, number];
};
export function limb(page: Page, o: Limb): { readonly missed: number };
