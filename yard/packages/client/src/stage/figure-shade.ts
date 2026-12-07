// A figure drawn as another's poses filled flat (run-whole R12: "The Shadow could be Hale's poses filled plum-black"):
// the colour it is drawn toward, and how far toward it every pixel goes. The stage draws it (actors.ts); the wiki shows
// the same figure with the same shade.

import { LATER } from "../shared/theme/later.ts";

export const SHADE: Readonly<Record<string, { readonly color: string; readonly k: number }>> = { hales_shadow: { color: LATER.shadow, k: 0.95 } };
