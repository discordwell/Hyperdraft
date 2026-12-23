// How a body strikes in a way its file has no clip for, by the stage's word for the blow (game.ts `Swing`): what its bones
// do over it, laid on the way it stands. Every other blow is the clip `attack`.

import type { Swing } from "../../game.ts";

/** What a blow has done to a body by a moment, radians forward: at the chest, at the neck, and the arm with what it carries. */
export type Struck = { readonly chest: number; readonly crown: number; readonly arm: number };

const soft = (u: number): number => u * u * (3 - 2 * u);
const part = (u: number, from: number, to: number): number => soft(Math.min(1, Math.max(0, (u - from) / (to - from))));

/** `at`: 0 as it winds up, 1 as the blow lands. */
export const BLOWS: Readonly<Partial<Record<Swing, (at: number) => Struck>>> = {
  /** The head goes back with its mouth open, what he carries out of the way, and comes down on her. */
  bite(at) {
    const back = part(at, 0, 0.62) * (1 - part(at, 0.72, 1)), down = part(at, 0.7, 1);
    return { chest: -0.26 * back + 0.5 * down, crown: -0.42 * back + 0.34 * down, arm: 0.5 * part(at, 0, 0.6) };
  },
};
