// A figure drawn as another's poses filled flat (run-whole R12: "The Shadow could be Hale's poses filled plum-black"):
// the colour it is drawn toward, and how far toward it every pixel goes. The stage draws it (actors.ts); the wiki shows
// the same figure with the same shade.

import { LATER } from "../shared/theme/later.ts";

// Hale's Shadow was Hale's poses filled plum-black; art top-up 4 painted its own figure, plum-dark already (the late
// notes, 2026-12-07 22:55), so no figure is shaded now.
export const SHADE: Readonly<Record<string, { readonly color: string; readonly k: number }>> = {};
