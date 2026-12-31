import type * as T from 'three';
import type { Cast } from '../../../../../packages/shell/src/cinema/scene.tsx';
import type { PaintedCart } from '../crosses.ts';
import type { PaintedScuff } from './scuff.ts';

/** How near the eye the edge lies that everybody stands along, in the stage's units (the shell's cinema/scene.tsx `Cinema.ground`). */
export const DECK = 3.2;

/** A fight as it is painted: its place in a few panes, and everybody in it a pane of painted poses (fight.ts). */
export type Paints = {
  /** Fetches the pictures of the place and of everybody who fights there. */
  fetch(): Promise<void>;
  /** The place; null for the title, which lies over a picture of the page's own. */
  readonly world: (() => { readonly root: T.Group; animate(time: number): void }) | null;
  /** Another fight begins in it: whoever is cast is the first of his kind. */
  begins(): void;
  cast(key: string): Cast;
  /** Her figure, to be posed by her tricks (theatre.tsx `skating`). */
  her(key: string): PaintedScuff;
  /** What he has over her (crosses.ts). */
  cart?(): PaintedCart;
};
