// A figure drawn as another's poses filled flat (run-whole R12: "The Shadow could be Hale's poses filled plum-black"):
// the colour it is drawn toward, and how far toward it every pixel goes. The stage draws it (actors.ts); the wiki shows
// the same figure with the same shade.

import { LATER } from "../shared/theme/later.ts";

// Hale's Shadow was Hale's poses filled plum-black, until art top-up 4 painted its own figure (the late notes, 2026-12-07
// 22:55). Ashworth's Reflection (Her Mark 4c, the split's ruling 12) is Ashworth's own poses drawn toward the glass's
// silver, half the way, so his face and coat still read through it: the man and his reflection side by side.
export const SHADE: Readonly<Record<string, { readonly color: string; readonly k: number }>> = { ashworths_reflection: { color: LATER.silver, k: 0.5 } };

/** A waiting figure's rim, in the design box's pixels: thin, as ui-v2 D12 draws it. */
export const RIM_PX = 1.6;
