// The drawing kit of everything the Beast's page draws in code (art.tsx, sets.ts): flat colour and one even ink line, as
// markup, every ink the skin's (skin.tsx `PALETTE`), on the shapes of lines.ts.

import { ellipse, flat, n, stroke } from "./lines.ts";
import { PALETTE } from "./skin.tsx";

/** A shape in its flat ink with the one ink line round it. */
export const inked = (d: string, fill: string, w = 3): string => `<path d="${d}" fill="${fill}" stroke="${PALETTE.ink}" stroke-width="${n(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;

/** His chalk: a pink stroke with its lighter core. */
export const chalk = (d: string, w: number): string => stroke(d, PALETTE.pink, w) + stroke(d, PALETTE.chalkLight, Math.max(0.6, w * 0.28));

/** An eye: white, ringed in the ink, its iris toward `look` (-1 left, 1 right), its pupil small when afraid. */
export function eye(cx: number, cy: number, r: number, iris: string, look: number, afraid = false): string {
  return inked(ellipse(cx, cy, r, r), PALETTE.paper, Math.max(1, r * 0.22)) + flat(ellipse(cx + look * r * 0.32, cy, r * 0.55, r * 0.55), iris) + flat(ellipse(cx + look * r * 0.4, cy, r * (afraid ? 0.18 : 0.28), r * (afraid ? 0.18 : 0.28)), PALETTE.ink);
}
