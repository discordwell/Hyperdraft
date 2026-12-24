// The drawing kit of everything the Beast's page draws in code (art.tsx): flat colour and one even ink line, as
// markup, every ink the skin's (skin.tsx `PALETTE`), on the shapes of lines.ts.

import { n, stroke } from "./lines.ts";
import { PALETTE } from "./skin.tsx";

/** A shape in its flat ink with the one ink line round it. */
export const inked = (d: string, fill: string, w = 3): string => `<path d="${d}" fill="${fill}" stroke="${PALETTE.ink}" stroke-width="${n(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;

/** His chalk: a pink stroke with its lighter core. */
export const chalk = (d: string, w: number): string => stroke(d, PALETTE.pink, w) + stroke(d, PALETTE.chalkLight, Math.max(0.6, w * 0.28));
