// What the title's page and the page that stands before its script has come have in common: the dark at the left, the name's
// place and size and the first choice's, all in one place, so that the one takes the other's place and nothing jumps.

import { skin } from "../shared/theme/skin.ts";

/** How strongly the title's dark covers the picture, from the page's left edge to where it is gone: shares of the shade's own width. */
const SHADE = [[96, 0], [92, 24], [66, 40], [25, 52], [0, 62]] as const;
/** The same colour as the phone's panel, which is all but shut. */
const DARK = skin.title.cover.slice(0, 7);
export const shade = `linear-gradient(100deg, ${SHADE.map(([much, at]) => `color-mix(in srgb, ${DARK} ${much}%, transparent) ${at}%`).join(", ")})`;

/** The desk's title, `k` making a length of so many pixels of a 1665 by 900 page (`titleWords`). */
export const frontCss = (k: (n: number) => string): string => `.front { position: absolute; inset: 0; }
.front-shade { position: absolute; inset: 0 30% 0 0; }
.front-name { position: absolute; left: ${k(64)}; top: ${k(37)}; display: flex; flex-direction: column; }
.front-name .kicker { font-size: max(15px, ${k(15)}) !important; height: ${k(48)}; }
.front-name h1 { font-size: ${k(227)}; line-height: 0.84; margin-left: -0.025em; }
.front-name h1 span { display: block; }`;

/** One of the choices, each a whole row: the lit one is a yellow bar. */
export const ROW = { wide: 461, high: 64 } as const;
